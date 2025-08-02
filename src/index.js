#!/usr/bin/env node

const { program } = require('commander');
const axios = require('axios');
const dotenv = require('dotenv');
const { processJsonToMarkdown } = require('./json_to_markdown');
const fs = require('fs');
const path = require('path');

// 環境変数の読み込み
dotenv.config();

// デフォルト設定
const DEFAULT_PPTR_GPT_URL = process.env.PPTR_GPT_URL || 'http://localhost:3000';
const DEFAULT_OUTPUT_DIR = process.env.OUTPUT_DIR || './output';
const DEFAULT_TITLE = process.env.DEFAULT_TITLE || 'chatgpt_conversation';

// CLIの設定
program
    .name('thread-vault')
    .description('ChatGPT conversation history auto-save tool')
    .version('0.1.0');

// fetchコマンド
program
    .command('fetch')
    .description('Fetch conversation history from pptr-gpt and save as Markdown')
    .option('-u, --url <url>', 'pptr-gpt server URL', DEFAULT_PPTR_GPT_URL)
    .option('-o, --output <dir>', 'Output directory', DEFAULT_OUTPUT_DIR)
    .option('-e, --endpoint <endpoint>', 'API endpoint to use', '/chat.history')
    .option('--dry-run', 'Show what would be done without actually doing it')
    .action(async (options) => {
        console.log('ThreadVault - Fetching conversation history\n');
        
        try {
            // pptr-gptからデータ取得
            const apiUrl = `${options.url}${options.endpoint}`;
            console.log(`Fetching from: ${apiUrl}`);
            
            if (options.dryRun) {
                console.log('[DRY RUN] Would fetch data from the API');
                return;
            }
            
            const response = await axios.get(apiUrl, { timeout: 10000 });
            console.log('✅ Data fetched successfully');
            
            // JSON→Markdown変換
            const result = await processJsonToMarkdown(response.data, {
                outputDir: options.output
            });
            
            if (result.success) {
                console.log(`✅ Markdown saved to: ${result.path}`);
            } else {
                console.error('❌ Conversion failed:', result.error);
                process.exit(1);
            }
            
        } catch (error) {
            console.error('❌ Error:', error.message);
            if (error.code === 'ECONNREFUSED') {
                console.error('\nMake sure pptr-gpt server is running');
            }
            process.exit(1);
        }
    });

// convertコマンド（JSONファイルから変換）
program
    .command('convert <jsonFile>')
    .description('Convert existing JSON file to Markdown')
    .option('-o, --output <dir>', 'Output directory', DEFAULT_OUTPUT_DIR)
    .option('-f, --filename <name>', 'Output filename (without extension)')
    .action(async (jsonFile, options) => {
        console.log('ThreadVault - Converting JSON to Markdown\n');
        
        if (!fs.existsSync(jsonFile)) {
            console.error(`❌ File not found: ${jsonFile}`);
            process.exit(1);
        }
        
        const result = await processJsonToMarkdown(jsonFile, {
            outputDir: options.output,
            filename: options.filename ? `${options.filename}.md` : undefined
        });
        
        if (result.success) {
            console.log(`✅ Markdown saved to: ${result.path}`);
        } else {
            console.error('❌ Conversion failed:', result.error);
            process.exit(1);
        }
    });

// testコマンド（接続テスト）
program
    .command('test')
    .description('Test connection to pptr-gpt server')
    .option('-u, --url <url>', 'pptr-gpt server URL', DEFAULT_PPTR_GPT_URL)
    .action(async (options) => {
        console.log('ThreadVault - Testing connection\n');
        console.log(`Server URL: ${options.url}`);
        
        try {
            const response = await axios.get(options.url, { timeout: 5000 });
            console.log('✅ Connection successful');
            console.log(`Status: ${response.status}`);
            
            // 利用可能なエンドポイントを探索
            console.log('\nChecking endpoints...');
            const endpoints = ['/chat.history', '/history', '/ask'];
            
            for (const endpoint of endpoints) {
                try {
                    await axios.get(`${options.url}${endpoint}`, { timeout: 3000 });
                    console.log(`✅ ${endpoint} - Available`);
                } catch (e) {
                    console.log(`❌ ${endpoint} - Not available`);
                }
            }
            
        } catch (error) {
            console.error('❌ Connection failed:', error.message);
            process.exit(1);
        }
    });

// デフォルトアクション（ヘルプ表示）
if (process.argv.length === 2) {
    program.help();
}

// CLIの実行
program.parse(process.argv);