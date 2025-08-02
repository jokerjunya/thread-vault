// pptr-gptから取得されるであろうJSONのモックデータ
// 実際の構造が判明したら調整

const mockChatHistory = {
  conversationId: "12345-67890-abcdef",
  title: "ChatGPTとのプログラミング相談",
  createdAt: "2025-08-01T10:00:00Z",
  updatedAt: "2025-08-01T11:30:00Z",
  messages: [
    {
      id: "msg-1",
      role: "user",
      content: "Pythonでファイルを読み込む方法を教えてください。",
      timestamp: "2025-08-01T10:00:00Z"
    },
    {
      id: "msg-2",
      role: "assistant",
      content: "Pythonでファイルを読み込む方法はいくつかあります。\n\n1. **基本的な方法**:\n```python\nwith open('filename.txt', 'r') as file:\n    content = file.read()\n    print(content)\n```\n\n2. **行ごとに読む**:\n```python\nwith open('filename.txt', 'r') as file:\n    for line in file:\n        print(line.strip())\n```",
      timestamp: "2025-08-01T10:01:00Z"
    },
    {
      id: "msg-3",
      role: "user",
      content: "エラーハンドリングも含めた例を見せてください。",
      timestamp: "2025-08-01T10:02:00Z"
    },
    {
      id: "msg-4",
      role: "assistant",
      content: "エラーハンドリングを含めた例です：\n\n```python\ntry:\n    with open('filename.txt', 'r', encoding='utf-8') as file:\n        content = file.read()\n        print(content)\nexcept FileNotFoundError:\n    print('ファイルが見つかりません')\nexcept IOError as e:\n    print(f'ファイルの読み込みエラー: {e}')\nexcept Exception as e:\n    print(f'予期しないエラー: {e}')\n```",
      timestamp: "2025-08-01T10:03:00Z"
    }
  ]
};

module.exports = {
  mockChatHistory
};