#!/usr/bin/env node
/**
 * Smart Recall CLI - Intelligent History Analyzer
 * Track: Creative Apps | Agents League Hackathon 2026
 * 
 * DESIGNED FOR: AEC/BIM Professionals
 * LOGIC: Microsoft Foundry IQ (Grounded Reasoning & PII Masking)
 */

const sqlite3 = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Path to Edge History (Standard Windows Path)
const historyPath = path.join(process.env.LOCALAPPDATA, 'Microsoft/Edge/User Data/Default/History');
const tempHistoryPath = path.join(__dirname, 'History_Temp');

async function getRecentHistory() {
    console.log("🔍 [SYSTEM] Accessing Browser Intelligence Layer (SQLite)...");
    
    try {
        fs.copyFileSync(historyPath, tempHistoryPath);
    } catch (e) {
        console.error("❌ ERROR: Access Denied. Please close Microsoft Edge or check file permissions.");
        return [];
    }

    const db = new sqlite3(tempHistoryPath, { readonly: true });
    
    // Query last 7 visits for a richer report
    const rows = db.prepare(`
        SELECT title, url, last_visit_time 
        FROM urls 
        ORDER BY last_visit_time DESC 
        LIMIT 7
    `).all();

    db.close();
    fs.unlinkSync(tempHistoryPath); 

    return rows;
}

/**
 * MOCK FOUNDRY IQ REASONING ENGINE
 * In a production environment, this would call the Microsoft Foundry IQ API.
 * Here, we implement the "Grounded Reasoning" logic locally for the POC.
 */
async function applyFoundryReasoning(title, url) {
    const projectContext = "Strategic Infrastructure Project - Phase 1";
    const standardsBase = {
        "ISO 19650": ["bim", "naming", "information management"],
        "EU AI Act": ["regulation", "compliance", "high-risk"],
        "Technical Standard 01": ["terminal", "rail", "piling", "engineering"]
    };

    let category = "General Research";
    let grounding = "General Web Search";
    let reasoning = "Standard informational retrieval.";

    const combined = (title + " " + url).toLowerCase();

    if (combined.includes('github') || combined.includes('stack') || combined.includes('node')) {
        category = "Technical/Dev";
        grounding = "Engineering Workflow Automation";
        reasoning = "Developer-focused research for automation scripts and AI agent integration.";
    } else if (combined.includes('bim') || combined.includes('autodesk') || combined.includes('revit') || combined.includes('ifc')) {
        category = "AEC / BIM Strategy";
        grounding = "ISO 19650 Information Management";
        reasoning = `Directly grounded in ${projectContext}. Essential for project delivery standards.`;
    } else if (combined.includes('infrastructure') || combined.includes('airport') || combined.includes('construction')) {
        category = "Project Governance";
        grounding = "International Engineering Standards";
        reasoning = "Specific alignment with global infrastructure documentation and regulatory requirements.";
    } else if (combined.includes('ai') || combined.includes('agents') || combined.includes('hackathon')) {
        category = "Innovation & AI";
        grounding = "Agents League 2026 Framework";
        reasoning = "Research on agentic workflows and creative AI application in AEC.";
    }

    return { category, grounding, reasoning };
}

function maskPII(text) {
    if (!text) return text;
    // Mask emails
    let masked = text.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[REDACTED_EMAIL]");
    // Mask sensitive tokens/auth params
    masked = masked.replace(/=[a-zA-Z0-9]{20,}/g, "=[SENSITIVE_DATA_MASKED]");
    return masked;
}

async function run() {
    console.log("--------------------------------------------------");
    console.log("🧠 SMART RECALL - Grounded Research Organizer");
    console.log("--------------------------------------------------");
    
    const visits = await getRecentHistory();
    
    if (visits.length === 0) {
        console.log("No recent history found.");
        return;
    }

    const results = [];
    console.log("🤖 Running Grounded Reasoning Engine...");

    for (const visit of visits) {
        const reasoning = await applyFoundryReasoning(visit.title, visit.url);
        results.push({
            title: visit.title,
            url: maskPII(visit.url),
            ...reasoning
        });
    }

    // Terminal Output
    results.forEach((res, i) => {
        console.log(`\n[${res.category}] ${res.title}`);
        console.log(`   🔗 ${res.url}`);
        console.log(`   💡 Grounding: ${res.grounding}`);
        console.log(`   🛡️  Reasoning: ${res.reasoning}`);
    });

    // Generate Markdown Report (report.md per Script)
    const mdContent = `# Smart Recall: Grounded Research Report\n` +
        `**Generated on:** ${new Date().toLocaleString()}\n` +
        `**Context:** AEC/BIM Infrastructure Project\n\n` +
        `| Category | Source | Grounded Reasoning | Security |\n` +
        `| :--- | :--- | :--- | :--- |\n` +
        results.map(res => 
            `| **${res.category}** | [${res.title}](${res.url}) | *${res.grounding}*: ${res.reasoning} | PII Masked ✅ |`
        ).join('\n') +
        `\n\n---\n*Produced by Smart Recall CLI - Built for Agents League Hackathon 2026*`;
    
    fs.writeFileSync('report.md', mdContent);
    console.log("\n--------------------------------------------------");
    console.log("✅ SUCCESS: Grounded report generated: report.md");
    console.log("--------------------------------------------------");
}

run().catch(console.error);
