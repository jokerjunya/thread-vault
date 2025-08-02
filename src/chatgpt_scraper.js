#!/usr/bin/env node

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

/**
 * ChatGPTから会話履歴を取得するスクリプト
 */
class ChatGPTScraper {
    constructor(options = {}) {
        this.headless = options.headless !== false; // デフォルトはheadless
        this.timeout = options.timeout || 30000; // 30秒
        this.outputDir = options.outputDir || './scraped_data';
    }

    async launch() {
        console.log('Launching browser...');
        
        this.browser = await puppeteer.launch({
            headless: this.headless,
            defaultViewport: { width: 1200, height: 800 },
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage'
            ]
        });

        this.page = await this.browser.newPage();
        
        // ユーザーエージェントを設定
        await this.page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    }

    async navigateToChatGPT() {
        console.log('Navigating to ChatGPT...');
        
        try {
            await this.page.goto('https://chat.openai.com/', { 
                waitUntil: 'networkidle2',
                timeout: this.timeout 
            });
            
            // ページが完全に読み込まれるまで待機
            await this.page.waitForTimeout(3000);
            
            console.log('✅ ChatGPT page loaded');
            return true;
        } catch (error) {
            console.error('❌ Failed to load ChatGPT:', error.message);
            return false;
        }
    }

    async checkLoginStatus() {
        console.log('Checking login status...');
        
        try {
            // ログインしている場合は会話履歴が表示される
            const conversationList = await this.page.$('nav[aria-label="Chat history"]');
            
            if (conversationList) {
                console.log('✅ Already logged in');
                return true;
            }
            
            // ログインボタンがある場合
            const loginButton = await this.page.$('button[data-testid="login-button"], a[href*="login"]');
            if (loginButton) {
                console.log('❌ Not logged in - please login manually');
                return false;
            }
            
            console.log('⚠️  Login status unclear');
            return false;
        } catch (error) {
            console.error('Error checking login status:', error.message);
            return false;
        }
    }

    async getConversationList() {
        console.log('Getting conversation list...');
        
        try {
            // 会話履歴のリストを取得
            await this.page.waitForSelector('nav[aria-label="Chat history"]', { timeout: 10000 });
            
            const conversations = await this.page.evaluate(() => {
                const navElement = document.querySelector('nav[aria-label="Chat history"]');
                if (!navElement) return [];
                
                const conversationElements = navElement.querySelectorAll('li a, div[role="button"]');
                const conversations = [];
                
                conversationElements.forEach((element, index) => {
                    const titleElement = element.querySelector('[title]') || element;
                    const title = titleElement.textContent?.trim() || titleElement.title || `Conversation ${index + 1}`;
                    const href = element.href;
                    
                    if (title && title !== 'New chat') {
                        conversations.push({
                            title: title.substring(0, 100), // タイトルを100文字に制限
                            url: href,
                            id: href ? href.split('/').pop() : `conv_${index}`
                        });
                    }
                });
                
                return conversations;
            });
            
            console.log(`✅ Found ${conversations.length} conversations`);
            return conversations;
        } catch (error) {
            console.error('❌ Failed to get conversation list:', error.message);
            return [];
        }
    }

    async scrapeConversation(conversationUrl) {
        console.log(`Scraping conversation: ${conversationUrl}`);
        
        try {
            await this.page.goto(conversationUrl, { 
                waitUntil: 'networkidle2',
                timeout: this.timeout 
            });
            
            // メッセージが読み込まれるまで待機
            await this.page.waitForTimeout(2000);
            
            const conversationData = await this.page.evaluate(() => {
                const messages = [];
                
                // メッセージ要素を取得
                const messageElements = document.querySelectorAll('[data-message-author-role]');
                
                messageElements.forEach((element, index) => {
                    const role = element.getAttribute('data-message-author-role');
                    const content = element.innerText || element.textContent || '';
                    
                    if (content.trim() && (role === 'user' || role === 'assistant')) {
                        messages.push({
                            id: `msg_${index}`,
                            role: role,
                            content: content.trim(),
                            timestamp: new Date().toISOString() // 実際のタイムスタンプは取得困難
                        });
                    }
                });
                
                return {
                    title: document.title.replace(' - ChatGPT', '') || 'ChatGPT Conversation',
                    url: window.location.href,
                    conversationId: window.location.pathname.split('/').pop(),
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    messages: messages
                };
            });
            
            console.log(`✅ Scraped ${conversationData.messages.length} messages`);
            return conversationData;
        } catch (error) {
            console.error('❌ Failed to scrape conversation:', error.message);
            return null;
        }
    }

    async saveConversation(conversationData, filename) {
        if (!conversationData) return null;
        
        // 出力ディレクトリを作成
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
        
        const filepath = path.join(this.outputDir, filename);
        fs.writeFileSync(filepath, JSON.stringify(conversationData, null, 2));
        
        console.log(`💾 Saved to: ${filepath}`);
        return filepath;
    }

    async scrapeAllConversations(limit = 5) {
        console.log(`\n=== Starting ChatGPT conversation scraping (limit: ${limit}) ===\n`);
        
        const results = [];
        
        try {
            await this.launch();
            
            const loaded = await this.navigateToChatGPT();
            if (!loaded) {
                throw new Error('Failed to load ChatGPT');
            }
            
            const loggedIn = await this.checkLoginStatus();
            if (!loggedIn) {
                if (!this.headless) {
                    console.log('\n⏳ Please login manually in the browser window, then press Enter to continue...');
                    await new Promise(resolve => {
                        process.stdin.once('data', () => resolve());
                    });
                } else {
                    throw new Error('Not logged in and running in headless mode');
                }
            }
            
            const conversations = await this.getConversationList();
            const conversationsToScrape = conversations.slice(0, limit);
            
            console.log(`\n📋 Scraping ${conversationsToScrape.length} conversations...\n`);
            
            for (let i = 0; i < conversationsToScrape.length; i++) {
                const conv = conversationsToScrape[i];
                console.log(`[${i + 1}/${conversationsToScrape.length}] ${conv.title}`);
                
                if (conv.url) {
                    const data = await this.scrapeConversation(conv.url);
                    if (data) {
                        const filename = `chatgpt_${conv.id}_${Date.now()}.json`;
                        const filepath = await this.saveConversation(data, filename);
                        results.push({ conversation: conv, filepath, data });
                    }
                }
                
                // 次の会話取得前に少し待機
                await this.page.waitForTimeout(1000);
            }
            
        } catch (error) {
            console.error('❌ Scraping failed:', error.message);
        } finally {
            if (this.browser) {
                await this.browser.close();
            }
        }
        
        console.log(`\n✅ Scraping completed. ${results.length} conversations saved.`);
        return results;
    }

    async close() {
        if (this.browser) {
            await this.browser.close();
        }
    }
}

// コマンドライン実行
if (require.main === module) {
    const args = process.argv.slice(2);
    const headless = !args.includes('--no-headless');
    const limit = parseInt(args.find(arg => arg.startsWith('--limit='))?.split('=')[1]) || 3;
    
    console.log('ChatGPT Conversation Scraper');
    console.log(`Mode: ${headless ? 'Headless' : 'GUI'}`);
    console.log(`Limit: ${limit} conversations\n`);
    
    const scraper = new ChatGPTScraper({ 
        headless,
        outputDir: './scraped_conversations'
    });
    
    scraper.scrapeAllConversations(limit)
        .then(results => {
            console.log('\n=== Results ===');
            results.forEach((result, i) => {
                console.log(`${i + 1}. ${result.conversation.title}`);
                console.log(`   File: ${result.filepath}`);
                console.log(`   Messages: ${result.data.messages.length}`);
            });
        })
        .catch(error => {
            console.error('Error:', error.message);
            process.exit(1);
        });
}

module.exports = ChatGPTScraper;