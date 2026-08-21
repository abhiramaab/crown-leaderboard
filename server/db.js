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

const SYNOPTIQ_REAL_LOGO_SVG = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 931 320' width='300' height='300' style='background:%230f172a;border-radius:12px;padding:8px'><defs><linearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'><stop offset='0%25' stop-color='%2338BDF8'/><stop offset='50%25' stop-color='%23818CF8'/><stop offset='100%25' stop-color='%23C084FC'/></linearGradient></defs><g transform='translate(0,320) scale(0.1,-0.1)'><path d='M7240 3074 c-90 -18 -313 -44 -382 -44 -83 0 -91 -12 -86 -122 l4 -87 -45 -7 c-69 -10 -176 -49 -238 -86 -62 -37 -132 -110 -157 -163 -25 -52 -23 -132 3 -158 21 -21 21 -21 68 -3 52 20 219 66 241 66 15 0 -59 -143 -217 -424 -100 -177 -167 -323 -222 -486 -28 -84 -32 -109 -33 -210 -1 -136 18 -207 71 -270 44 -51 92 -76 177 -91 140 -26 271 25 405 158 46 46 84 83 85 81 1 -2 11 -22 21 -46 72 -167 289 -212 498 -104 67 35 198 159 249 238 23 35 43 62 44 61 2 -1 9 -35 18 -74 17 -81 45 -132 103 -184 134 -122 437 -84 601 74 17 17 32 26 32 21 0 -12 -82 -214 -138 -340 -53 -120 -124 -261 -180 -357 -65 -114 -69 -112 200 -98 373 20 399 22 419 42 16 16 18 41 18 236 0 191 11 434 26 573 2 25 7 74 11 110 14 151 85 529 118 631 54 168 145 328 230 408 29 27 34 56 12 64 -8 3 -47 1 -88 -5 -40 -6 -132 -8 -204 -5 -72 2 -139 0 -148 -5 -11 -6 -16 -23 -16 -54 l0 -45 -47 40 c-30 25 -70 46 -108 57 -82 23 -195 8 -299 -41 -88 -42 -243 -169 -307 -251 -63 -81 -134 -207 -155 -277 -33 -107 -135 -165 -269 -155 -135 11 -167 84 -99 227 33 68 55 93 205 242 190 186 207 215 122 206 -27 -2 -82 -14 -123 -25 -111 -31 -190 -36 -300 -16 -52 9 -111 17 -130 18 l-35 1 -12 -111 c-15 -144 -46 -259 -98 -364 -74 -148 -140 -210 -222 -210 -34 0 -46 5 -67 31 -60 71 -25 230 130 600 l45 106 105 5 c99 5 110 7 183 45 l77 40 34 -28 c53 -44 118 -62 213 -57 194 10 328 122 327 274 -1 72 -33 127 -97 162 -101 55 -202 49 -437 -28 -84 -28 -158 -50 -164 -50 -7 0 21 44 61 98 102 135 105 141 100 163 -6 23 -35 23 -133 3z' fill='url(%23g)'/></g></svg>";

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

    // Ensure Synoptiq logo is real logo SVG if old wave image
    const synoptiqEntry = data.leaderboard.find(p => p.url.includes('usesynoptiq.com') || p.name === 'Synoptiq');
    if (synoptiqEntry && synoptiqEntry.logo.includes('unsplash')) {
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
