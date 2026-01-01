// DOM元素
const messageContent = document.getElementById('messageContent');
const submitBtn = document.getElementById('submitBtn');
const messagesContainer = document.getElementById('messagesContainer');

// 页面加载时获取留言
document.addEventListener('DOMContentLoaded', function() {
    loadMessages();
});

// 提交留言
submitBtn.addEventListener('click', function() {
    submitMessage();
});

// 监听回车键提交（Ctrl+Enter）
messageContent.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.key === 'Enter') {
        submitMessage();
    }
});

function submitMessage() {
    const content = messageContent.value.trim();
    const authorName = document.getElementById('authorName').value.trim();
    
    if (!content) {
        alert('请输入留言内容！');
        return;
    }
    
    // 禁用提交按钮
    submitBtn.disabled = true;
    submitBtn.textContent = '提交中...';
    
    // 发送POST请求
    fetch('/api/messages', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            content: content,
            author_name: authorName
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // 清空输入框
            messageContent.value = '';
            document.getElementById('authorName').value = '';
            // 重新加载留言列表
            loadMessages();
            alert('留言发表成功！');
        } else {
            alert('发表失败：' + data.error);
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('网络错误，请稍后重试');
    })
    .finally(() => {
        // 恢复提交按钮
        submitBtn.disabled = false;
        submitBtn.textContent = '发表留言';
    });
}

function loadMessages() {
    // 显示加载状态
    messagesContainer.innerHTML = '<div class="loading">加载中...</div>';
    
    // 发送GET请求获取留言
    fetch('/api/messages')
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            displayMessages(data.messages);
        } else {
            messagesContainer.innerHTML = '<div class="error">加载失败：' + data.error + '</div>';
        }
    })
    .catch(error => {
        console.error('Error:', error);
        messagesContainer.innerHTML = '<div class="error">网络错误，请刷新页面重试</div>';
    });
}

function displayMessages(messages) {
    if (messages.length === 0) {
        messagesContainer.innerHTML = '<div class="no-messages">暂无留言，来发表第一条吧！</div>';
        return;
    }
    
    let html = '';
    messages.forEach(message => {
        const time = new Date(message.created_at).toLocaleString('zh-CN');
        const author = message.author_name ? message.author_name : '匿名用户';
        html += `
            <div class="message-item">
                <div class="message-author">${escapeHtml(author)}</div>
                <div class="message-content">${escapeHtml(message.content)}</div>
                <div class="message-time">${time}</div>
            </div>
        `;
    });
    
    messagesContainer.innerHTML = html;
}

// HTML转义函数，防止XSS攻击
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}