from flask import Flask, render_template, request, jsonify, session, redirect, url_for
import sqlite3
import json
import random
from datetime import datetime, timedelta
import os

app = Flask(__name__)
app.secret_key = 'newyear2025-messageboard-secret-key-change-in-production'

def init_database():
    """初始化数据库"""
    conn = sqlite3.connect('database.db')
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            content TEXT NOT NULL,
            author_name TEXT DEFAULT '匿名用户',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            likes INTEGER DEFAULT 0,
            is_newyear_blessing INTEGER DEFAULT 0,
            ip_address TEXT
        )
    ''')
    conn.commit()
    conn.close()

def get_newyear_stats():
    """获取跨年统计信息"""
    now = datetime.now()
    # 计算从2026年1月1日开始到现在经过的秒数
    year_start = datetime(2026, 1, 1)
    seconds_since_year_start = max(0, int((now - year_start).total_seconds()))
    
    conn = sqlite3.connect('database.db')
    cursor = conn.cursor()
    cursor.execute('SELECT COUNT(*) FROM messages WHERE is_newyear_blessing = 1')
    blessing_count = cursor.fetchone()[0]
    cursor.execute('SELECT COUNT(*) FROM messages')
    total_count = cursor.fetchone()[0]
    cursor.execute('SELECT COUNT(DISTINCT ip_address) FROM messages WHERE ip_address IS NOT NULL')
    unique_visitors = cursor.fetchone()[0]
    conn.close()
    
    return {
        'seconds_since_year_start': seconds_since_year_start,
        'blessing_count': blessing_count,
        'total_messages': total_count,
        'unique_visitors': unique_visitors,
        'year_start_date': year_start.strftime('%Y年1月1日'),
        'current_time': now.strftime('%Y-%m-%d %H:%M:%S')
    }

@app.route('/')
def index():
    """主页"""
    return render_template('index.html')

@app.route('/api/messages', methods=['GET'])
def get_messages():
    """获取所有留言"""
    try:
        conn = sqlite3.connect('database.db')
        cursor = conn.cursor()
        cursor.execute('SELECT id, content, author_name, created_at, likes, is_newyear_blessing FROM messages ORDER BY created_at DESC LIMIT 100')
        messages = cursor.fetchall()
        conn.close()
        
        message_list = []
        for msg in messages:
            message_list.append({
                'id': msg[0],
                'content': msg[1],
                'author_name': msg[2],
                'created_at': msg[3],
                'likes': msg[4],
                'is_newyear_blessing': bool(msg[5])
            })
        
        return jsonify({
            'success': True, 
            'messages': message_list,
            'stats': get_newyear_stats()
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/api/messages', methods=['POST'])
def add_message():
    """添加新留言"""
    try:
        data = request.get_json()
        content = data.get('content', '').strip()
        author_name = data.get('author_name', '').strip()
        is_newyear_blessing = data.get('is_newyear_blessing', False)
        
        if not content:
            return jsonify({'success': False, 'error': '留言内容不能为空'})
        
        if len(content) > 200:
            return jsonify({'success': False, 'error': '留言内容不能超过200字符'})
        
        if len(author_name) > 50:
            return jsonify({'success': False, 'error': '昵称不能超过50字符'})
        
        # 获取客户端IP
        ip_address = request.environ.get('HTTP_X_REAL_IP', request.remote_addr)
        
        conn = sqlite3.connect('database.db')
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO messages (content, author_name, is_newyear_blessing, ip_address) VALUES (?, ?, ?, ?)',
            (content, author_name, 1 if is_newyear_blessing else 0, ip_address)
        )
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': '留言发表成功！'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/api/messages/<int:message_id>/like', methods=['POST'])
def like_message(message_id):
    """点赞留言"""
    try:
        conn = sqlite3.connect('database.db')
        cursor = conn.cursor()
        cursor.execute('UPDATE messages SET likes = likes + 1 WHERE id = ?', (message_id,))
        conn.commit()
        
        cursor.execute('SELECT likes FROM messages WHERE id = ?', (message_id,))
        new_likes = cursor.fetchone()[0]
        conn.close()
        
        return jsonify({'success': True, 'likes': new_likes, 'message': '点赞成功！'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

@app.route('/api/stats')
def get_stats():
    """获取统计信息"""
    return jsonify(get_newyear_stats())

@app.route('/health')
def health_check():
    """健康检查接口"""
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

if __name__ == '__main__':
    init_database()
    # 开发模式配置
    app.run(debug=True, host='0.0.0.0', port=80, threaded=True)
    # 生产环境建议使用：gunicorn -w 4 -b 0.0.0.0:5000 app:app