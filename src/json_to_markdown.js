const fs = require('fs');
const path = require('path');

/**
 * JSON形式の会話履歴をMarkdown形式に変換
 * @param {Object} chatData - 会話履歴のJSONデータ
 * @returns {string} Markdown形式の文字列
 */
function convertToMarkdown(chatData) {
    // タイトルとメタデータ
    const title = chatData.title || 'ChatGPT Conversation';
    const date = new Date(chatData.createdAt || new Date()).toISOString().split('T')[0];
    
    // Front-matter
    let markdown = `---
date: ${date}
title: ${title}
---

# ${title}

`;
    
    // 会話の内容
    if (chatData.messages && Array.isArray(chatData.messages)) {
        chatData.messages.forEach((message, index) => {
            const role = message.role === 'user' ? 'User' : 'Assistant';
            const timestamp = message.timestamp ? 
                new Date(message.timestamp).toLocaleString('ja-JP') : '';
            
            markdown += `## ${role}:\n`;
            if (timestamp) {
                markdown += `*${timestamp}*\n\n`;
            }
            markdown += `${message.content}\n\n`;
            
            // メッセージ間の区切り線（最後のメッセージ以外）
            if (index < chatData.messages.length - 1) {
                markdown += '---\n\n';
            }
        });
    }
    
    return markdown;
}

/**
 * Markdownファイルを保存
 * @param {string} markdown - Markdown形式の文字列
 * @param {Object} options - 保存オプション
 * @param {string} options.outputDir - 保存先ディレクトリ
 * @param {string} options.filename - ファイル名（省略時は自動生成）
 * @param {Object} chatData - 元の会話データ（ファイル名生成用）
 * @returns {string} 保存したファイルのパス
 */
function saveMarkdown(markdown, options = {}, chatData = {}) {
    const outputDir = options.outputDir || './output';
    
    // ディレクトリが存在しない場合は作成
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }
    
    // ファイル名の生成
    let filename = options.filename;
    if (!filename) {
        const date = new Date(chatData.createdAt || new Date())
            .toISOString().split('T')[0];
        const title = (chatData.title || 'conversation')
            .toLowerCase()
            .replace(/[^a-z0-9\u3040-\u309f\u30a0-\u30ff\u4e00-\u9faf]/g, '_')
            .replace(/_+/g, '_')
            .substring(0, 50);
        filename = `${date}_${title}.md`;
    }
    
    const filepath = path.join(outputDir, filename);
    
    // ファイルの保存
    fs.writeFileSync(filepath, markdown, 'utf-8');
    
    return filepath;
}

/**
 * メイン処理：JSONからMarkdownへの変換と保存
 * @param {Object|string} jsonData - JSONデータまたはJSONファイルのパス
 * @param {Object} options - オプション
 * @returns {Object} 処理結果
 */
async function processJsonToMarkdown(jsonData, options = {}) {
    try {
        // 文字列の場合はファイルパスとして扱う
        let chatData;
        if (typeof jsonData === 'string') {
            // ファイルの存在確認
            if (!fs.existsSync(jsonData)) {
                throw new Error(`ファイルが見つかりません: ${jsonData}`);
            }
            
            const jsonContent = fs.readFileSync(jsonData, 'utf-8');
            
            // JSON解析
            try {
                chatData = JSON.parse(jsonContent);
            } catch (parseError) {
                throw new Error(`無効なJSONファイル: ${parseError.message}`);
            }
        } else {
            chatData = jsonData;
        }
        
        // データ検証
        if (!chatData || typeof chatData !== 'object') {
            throw new Error('有効な会話データが見つかりません');
        }
        
        if (!chatData.messages || !Array.isArray(chatData.messages)) {
            throw new Error('メッセージ配列が見つかりません');
        }
        
        // Markdown変換
        const markdown = convertToMarkdown(chatData);
        
        // ファイル保存
        const savedPath = saveMarkdown(markdown, options, chatData);
        
        return {
            success: true,
            path: savedPath,
            markdown: markdown
        };
        
    } catch (error) {
        return {
            success: false,
            error: error.message,
            details: error.stack
        };
    }
}

module.exports = {
    convertToMarkdown,
    saveMarkdown,
    processJsonToMarkdown
};