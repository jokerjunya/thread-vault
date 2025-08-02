#!/usr/bin/env node

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// POC: pptr-gptからJSON取得を検証するスクリプト

const PPTR_GPT_BASE_URL = process.env.PPTR_GPT_URL || 'http://localhost:3000';

async function testConnection() {
    console.log('=== Phase 0 POC: pptr-gpt接続テスト ===\n');
    console.log(`接続先: ${PPTR_GPT_BASE_URL}`);
    
    try {
        // ベースURLへのGETリクエスト
        const response = await axios.get(PPTR_GPT_BASE_URL);
        console.log('✅ サーバーへの接続成功');
        console.log('ステータスコード:', response.status);
        console.log('レスポンスヘッダー:', JSON.stringify(response.headers, null, 2));
        
        // レスポンスボディがあれば表示
        if (response.data) {
            console.log('\nレスポンスボディ:');
            console.log(JSON.stringify(response.data, null, 2));
        }
    } catch (error) {
        console.error('❌ 接続エラー:', error.message);
        if (error.response) {
            console.error('ステータスコード:', error.response.status);
            console.error('エラーレスポンス:', error.response.data);
        }
        return false;
    }
    
    return true;
}

async function testEndpoints() {
    console.log('\n=== エンドポイントテスト ===\n');
    
    // テスト対象のエンドポイント
    const endpoints = [
        { path: '/ask', method: 'GET' },
        { path: '/ask', method: 'POST' },
        { path: '/chat.history', method: 'GET' },
        { path: '/chat/history', method: 'GET' },
        { path: '/history', method: 'GET' },
        { path: '/api/chat/history', method: 'GET' }
    ];
    
    for (const endpoint of endpoints) {
        console.log(`\nテスト: ${endpoint.method} ${endpoint.path}`);
        
        try {
            const config = {
                method: endpoint.method,
                url: `${PPTR_GPT_BASE_URL}${endpoint.path}`,
                timeout: 5000
            };
            
            if (endpoint.method === 'POST') {
                config.data = { message: 'test' };
                config.headers = { 'Content-Type': 'application/json' };
            }
            
            const response = await axios(config);
            console.log(`✅ 成功 - ステータス: ${response.status}`);
            
            // レスポンスをファイルに保存
            const filename = `response_${endpoint.method}_${endpoint.path.replace(/\//g, '_')}.json`;
            const filepath = path.join(__dirname, '..', 'poc_results', filename);
            
            fs.mkdirSync(path.dirname(filepath), { recursive: true });
            fs.writeFileSync(filepath, JSON.stringify({
                endpoint: endpoint,
                status: response.status,
                headers: response.headers,
                data: response.data
            }, null, 2));
            
            console.log(`   → レスポンスを保存: poc_results/${filename}`);
            
        } catch (error) {
            console.log(`❌ 失敗 - ${error.message}`);
            if (error.response) {
                console.log(`   ステータス: ${error.response.status}`);
            }
        }
    }
}

async function main() {
    console.log('ThreadVault - Phase 0 POC\n');
    console.log('前提条件:');
    console.log('- pptr-gptサーバーが起動していること');
    console.log('- デフォルトポート: 3000 (環境変数PPTR_GPT_URLで変更可能)\n');
    
    // 接続テスト
    const connected = await testConnection();
    
    if (!connected) {
        console.log('\n⚠️  pptr-gptサーバーに接続できません。');
        console.log('以下を確認してください:');
        console.log('1. pptr-gptがインストールされているか');
        console.log('2. サーバーが起動しているか (npm start等)');
        console.log('3. ポート番号が正しいか');
        return;
    }
    
    // エンドポイントテスト
    await testEndpoints();
    
    console.log('\n=== POC完了 ===');
    console.log('結果はpoc_resultsフォルダに保存されました。');
}

// 実行
main().catch(error => {
    console.error('予期しないエラー:', error);
    process.exit(1);
});