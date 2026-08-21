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

const SYNOPTIQ_REAL_LOGO_SVG = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'><rect width='100' height='100' rx='24' fill='url(%23g)'/><text x='50%25' y='54%25' dominant-baseline='central' text-anchor='middle' fill='%23ffffff' font-family='system-ui, -apple-system, sans-serif' font-size='58' font-weight='900'>S</text><defs><linearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'><stop offset='0%25' stop-color='%2338BDF8'/><stop offset='50%25' stop-color='%23818CF8'/><stop offset='100%25' stop-color='%23C084FC'/></linearGradient></defs></svg>";

const INITIAL_LEADERBOARD = [
  {
    id: "proj_synoptiq_1",
    rank: 1,
    name: "Synoptiq",
    tagline: "Autonomous AI agents & workflows for modern engineering teams",
    url: "https://usesynoptiq.com",
    logo: SYNOPTIQ_REAL_LOGO_SVG,
    category: "AI",
    totalBidUsd: 1,
    owner: "@builder",
    clicks: 14,
    updatedAt: new Date().toISOString(),
    isTakeover: false
  }
];

const INITIAL_ACTIVITIES = [
  {
    id: "act_synoptiq_1",
    type: "BID",
    projectName: "Synoptiq",
    amount: 1,
    owner: "@builder",
    timestamp: new Date().toISOString(),
    details: "Bid $1 to claim Rank #1"
  }
];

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
          totalVolumeUsd: 1,
          totalBids: 1,
          activeProjects: 1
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
      return { 
        leaderboard: INITIAL_LEADERBOARD, 
        activities: INITIAL_ACTIVITIES, 
        orders: {}, 
        stats: { totalVolumeUsd: 1, totalBids: 1, activeProjects: 1 } 
      };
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

    if (!data.leaderboard || data.leaderboard.length === 0) {
      data.leaderboard = INITIAL_LEADERBOARD;
      data.activities = INITIAL_ACTIVITIES;
      data.stats = { totalVolumeUsd: 1, totalBids: 1, activeProjects: 1 };
    }

    // Always ensure Synoptiq has the clean bold S logo
    const synoptiqEntry = data.leaderboard.find(p => p.url.includes('usesynoptiq.com') || p.name === 'Synoptiq');
    if (synoptiqEntry) {
      synoptiqEntry.logo = SYNOPTIQ_REAL_LOGO_SVG;
    }
    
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
    return data.activities && data.activities.length > 0 ? data.activities : INITIAL_ACTIVITIES;
  }

  getStats() {
    const data = this.read();
    return data.stats || { totalVolumeUsd: 1, totalBids: 1, activeProjects: 1 };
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
    if (!data.leaderboard) data.leaderboard = [];
    if (!data.activities) data.activities = [];
    if (!data.stats) data.stats = { totalVolumeUsd: 0, totalBids: 0, activeProjects: 0 };

    const existingIndex = data.leaderboard.findIndex(p => p.url.toLowerCase() === url.toLowerCase() || p.name.toLowerCase() === name.toLowerCase());
    
    let project;
    const now = new Date();

    if (existingIndex >= 0) {
      project = data.leaderboard[existingIndex];
      project.totalBidUsd += bidAmountUsd;
      project.name = name || project.name;
      project.tagline = tagline || project.tagline;
      if (logo) project.logo = logo;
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
