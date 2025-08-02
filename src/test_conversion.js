#!/usr/bin/env node

const { processJsonToMarkdown } = require('./json_to_markdown');
const { mockChatHistory } = require('./mock_data');
const fs = require('fs');
const path = require('path');

async function testConversion() {
    console.log('=== JSON→Markdown変換テスト ===\n');
    
    // モックデータを使用した変換テスト
    console.log('1. モックデータでの変換テスト');
    const result = await processJsonToMarkdown(mockChatHistory, {
        outputDir: './test_output'
    });
    
    if (result.success) {
        console.log('✅ 変換成功');
        console.log(`   保存先: ${result.path}`);
        console.log('\n--- 生成されたMarkdown (プレビュー) ---');
        console.log(result.markdown.substring(0, 500) + '...\n');
    } else {
        console.log('❌ 変換失敗:', result.error);
    }
    
    // 実際のJSONファイルがある場合のテスト
    console.log('2. POC結果のJSONファイルでの変換テスト');
    const pocResultsDir = path.join(__dirname, '..', 'poc_results');
    
    if (fs.existsSync(pocResultsDir)) {
        const files = fs.readdirSync(pocResultsDir)
            .filter(f => f.endsWith('.json'));
        
        if (files.length > 0) {
            console.log(`   ${files.length}個のJSONファイルを発見`);
            
            for (const file of files) {
                const filepath = path.join(pocResultsDir, file);
                console.log(`\n   処理中: ${file}`);
                
                const result = await processJsonToMarkdown(filepath, {
                    outputDir: './test_output'
                });
                
                if (result.success) {
                    console.log(`   ✅ 変換成功: ${result.path}`);
                } else {
                    console.log(`   ❌ 変換失敗: ${result.error}`);
                }
            }
        } else {
            console.log('   JSONファイルが見つかりません');
        }
    } else {
        console.log('   poc_resultsディレクトリが存在しません');
    }
    
    console.log('\n=== テスト完了 ===');
}

// 実行
testConversion().catch(error => {
    console.error('エラー:', error);
    process.exit(1);
});