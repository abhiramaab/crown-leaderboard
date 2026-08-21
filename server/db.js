import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'leaderboard_data.json');

// Initialize Supabase if env vars are present
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

export const supabase = (supabaseUrl && supabaseKey) 
  ? createClient(supabaseUrl, supabaseKey) 
  : null;

const INITIAL_LEADERBOARD = [];
const INITIAL_ACTIVITIES = [];

class Database {
  constructor() {
    this.init();
  }

  init() {
    if (!fs.existsSync(DB_FILE)) {
      const data = {
        leaderboard: INITIAL_LEADERBOARD,
        activities: INITIAL_ACTIVITIES,
        orders: {},
        stats: {
          totalVolumeUsd: 0,
          totalBids: 0,
          activeProjects: 0
        }
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    }
  }

  read() {
    try {
      if (!fs.existsSync(DB_FILE)) {
        this.init();
      }
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    } catch (err) {
      return { leaderboard: [], activities: [], orders: {}, stats: { totalVolumeUsd: 0, totalBids: 0, activeProjects: 0 } };
    }
  }

  write(data) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    } catch (err) {
      console.error("DB Write error:", err);
    }
  }

  getLeaderboard() {
    const data = this.read();
    
    const now = new Date();
    data.leaderboard.forEach(item => {
      if (item.isTakeover && item.takeoverExpiresAt && new Date(item.takeoverExpiresAt) < now) {
        item.isTakeover = false;
        item.takeoverExpiresAt = null;
      }
    });

    data.leaderboard.sort((a, b) => b.totalBidUsd - a.totalBidUsd);
    data.leaderboard.forEach((item, index) => {
      item.rank = index + 1;
    });

    this.write(data);
    return data.leaderboard;
  }

  getActivities() {
    const data = this.read();
    return data.activities;
  }

  getStats() {
    const data = this.read();
    return data.stats;
  }

  saveOrder(orderId, orderDetails) {
    const data = this.read();
    data.orders[orderId] = orderDetails;
    this.write(data);
  }

  getOrder(orderId) {
    const data = this.read();
    return data.orders[orderId];
  }

  addOrUpdateBid({ name, tagline, url, logo, category, owner, bidAmountUsd, isTakeover = false }) {
    const data = this.read();
    const existingIndex = data.leaderboard.findIndex(p => p.url.toLowerCase() === url.toLowerCase() || p.name.toLowerCase() === name.toLowerCase());
    
    let project;
    const now = new Date();

    if (existingIndex >= 0) {
      project = data.leaderboard[existingIndex];
      project.totalBidUsd += bidAmountUsd;
      project.name = name || project.name;
      project.tagline = tagline || project.tagline;
      project.logo = logo || project.logo;
      project.category = category || project.category;
      project.owner = owner || project.owner;
      project.updatedAt = now.toISOString();
    } else {
      project = {
        id: "proj_" + Date.now(),
        rank: 99,
        name,
        tagline: tagline || "Pay-to-rank featured application",
        url,
        logo: logo || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80",
        category: category || "SaaS",
        totalBidUsd: bidAmountUsd,
        owner: owner || "@anonymous",
        clicks: 0,
        updatedAt: now.toISOString(),
        isTakeover: false,
      };
      data.leaderboard.push(project);
    }

    if (isTakeover) {
      data.leaderboard.forEach(p => { p.isTakeover = false; p.takeoverExpiresAt = null; });
      project.isTakeover = true;
      project.takeoverExpiresAt = new Date(Date.now() + 3 * 3600000).toISOString();
    }

    data.leaderboard.sort((a, b) => b.totalBidUsd - a.totalBidUsd);
    data.leaderboard.forEach((item, index) => { item.rank = index + 1; });

    const activity = {
      id: "act_" + Date.now(),
      type: isTakeover ? "TAKEOVER" : "BID",
      projectName: project.name,
      amount: bidAmountUsd,
      owner: project.owner,
      timestamp: now.toISOString(),
      details: isTakeover ? `Initiated 3-Hour Leaderboard Takeover ($${bidAmountUsd})` : `Bid $${bidAmountUsd} to reach Rank #${project.rank}`
    };

    data.activities.unshift(activity);
    if (data.activities.length > 50) data.activities.pop();

    data.stats.totalVolumeUsd += bidAmountUsd;
    data.stats.totalBids += 1;
    data.stats.activeProjects = data.leaderboard.length;

    this.write(data);

    // Also sync to Supabase asynchronously if configured
    if (supabase) {
      supabase.from('leaderboard').upsert([project]).catch(err => console.error("Supabase sync error:", err));
    }

    return { project, activity, leaderboard: data.leaderboard };
  }

  incrementClicks(id) {
    const data = this.read();
    const item = data.leaderboard.find(p => p.id === id);
    if (item) {
      item.clicks = (item.clicks || 0) + 1;
      this.write(data);
    }
  }
}

export const db = new Database();
