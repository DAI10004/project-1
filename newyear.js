// 跨年主题JavaScript功能
// New Year Theme JavaScript Features

// 烟花特效配置
const fireworkConfig = {
    colors: ['#ff6b6b', '#ffd93d', '#6bcf7f', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3'],
    particles: 20,
    gravity: 0.1,
    fadeSpeed: 0.015,
    isMobile: false
};

// 雪花配置
const snowConfig = {
    count: 30,
    speed: 1,
    size: [2, 4],
    interval: 8000 // 雪花生成间隔(毫秒)
};

// 检测是否为移动设备
function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
           (window.innerWidth <= 768);
}

// 初始化跨年特效
function initNewYearEffects() {
    createFireworksContainer();
    createSnowEffect();
    initCountdown();
    initFireworkClick();
    initBlessingMode();
    initStatisticsUpdate();
    
    // 根据设备类型调整特效
    if (isMobileDevice()) {
        fireworkConfig.isMobile = true;
        fireworkConfig.particles = 10; // 移动设备减少粒子数量
        snowConfig.count = 20; // 移动设备减少雪花数量
    }
}

// 创建烟花容器
function createFireworksContainer() {
    const container = document.createElement('div');
    container.id = 'fireworks';
    container.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 9999;
        overflow: hidden;
    `;
    document.body.appendChild(container);
}

// 创建烟花效果
function createFirework(x, y) {
    const colors = fireworkConfig.colors;
    const particles = [];
    
    // 创建主烟花粒子
    for (let i = 0; i < fireworkConfig.particles; i++) {
        const particle = document.createElement('div');
        particle.className = 'firework-particle';
        particle.style.cssText = `
            position: absolute;
            width: 4px;
            height: 4px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            border-radius: 50%;
            pointer-events: none;
            box-shadow: 0 0 6px currentColor;
        `;
        
        // 计算粒子轨迹
        const angle = (Math.PI * 2 * i) / fireworkConfig.particles;
        const velocity = Math.random() * 8 + 4;
        const life = Math.random() * 60 + 40;
        
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        
        document.getElementById('fireworks').appendChild(particle);
        
        particles.push({
            element: particle,
            x: x,
            y: y,
            vx: Math.cos(angle) * velocity,
            vy: Math.sin(angle) * velocity,
            life: life,
            maxLife: life
        });
    }
    
    // 动画循环
    function animate() {
        let alive = false;
        
        particles.forEach((particle, index) => {
            if (particle.life > 0) {
                alive = true;
                
                // 更新位置
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.vy += fireworkConfig.gravity;
                
                // 更新生命值和透明度
                particle.life--;
                const opacity = particle.life / particle.maxLife;
                particle.element.style.opacity = opacity;
                particle.element.style.left = particle.x + 'px';
                particle.element.style.top = particle.y + 'px';
                
                // 添加闪烁效果
                if (Math.random() < 0.1) {
                    particle.element.style.transform = `scale(${1 + Math.random() * 0.5})`;
                }
            } else {
                // 移除粒子
                particle.element.remove();
            }
        });
        
        if (alive) {
            requestAnimationFrame(animate);
        }
    }
    
    animate();
}

// 创建雪花效果
function createSnowEffect() {
    const snowContainer = document.createElement('div');
    snowContainer.id = 'snow-container';
    snowContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 1;
        overflow: hidden;
    `;
    document.body.appendChild(snowContainer);
    
    for (let i = 0; i < snowConfig.count; i++) {
        createSnowflake(snowContainer);
    }
    
    // 定期创建新雪花
    setInterval(() => {
        createSnowflake(snowContainer);
    }, snowConfig.interval);
}

// 创建单个雪花
function createSnowflake(container) {
    const snowflake = document.createElement('div');
    const size = Math.random() * (snowConfig.size[1] - snowConfig.size[0]) + snowConfig.size[0];
    
    snowflake.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        background: white;
        border-radius: 50%;
        opacity: ${Math.random() * 0.8 + 0.2};
        left: ${Math.random() * window.innerWidth}px;
        top: -10px;
        box-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
    `;
    
    container.appendChild(snowflake);
    
    // 雪花下落动画
    function fall() {
        let y = parseFloat(snowflake.style.top);
        const x = parseFloat(snowflake.style.left);
        
        y += Math.random() * snowConfig.speed;
        snowflake.style.top = y + 'px';
        
        // 左右摆动
        const sway = Math.sin(y * 0.01) * 2;
        snowflake.style.left = (x + sway) + 'px';
        
        // 旋转效果
        snowflake.style.transform = `rotate(${y * 0.5}deg)`;
        
        if (y < window.innerHeight + 10) {
            requestAnimationFrame(fall);
        } else {
            snowflake.remove();
        }
    }
    
    fall();
}



// 初始化倒计时
function initCountdown() {
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    
    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;
    
    function updateCountdown() {
        const now = new Date();
        // 2026年1月1日零点
        const yearStart = new Date(2026, 0, 1);
        // 计算从2026年开始到现在的天数
        const diff = now - yearStart;
        
        // 如果现在在2026年之前，显示0
        if (diff <= 0) {
            daysEl.textContent = '00';
            hoursEl.textContent = '00';
            minutesEl.textContent = '00';
            secondsEl.textContent = '00';
            return;
        }
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        daysEl.textContent = String(days).padStart(2, '0');
        hoursEl.textContent = String(hours).padStart(2, '0');
        minutesEl.textContent = String(minutes).padStart(2, '0');
        secondsEl.textContent = String(seconds).padStart(2, '0');
    }
    
    updateCountdown();
    setInterval(updateCountdown, 2000); // 移动设备减少更新频率
}

// 初始化点击烟花效果
function initFireworkClick() {
    let clickCount = 0;
    const clickThreshold = 5;
    
    document.addEventListener('click', function(e) {
        // 避免在输入框中触发
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }
        
        clickCount++;
        createFirework(e.clientX, e.clientY);
        
        // 每点击5次触发大型烟花（移动设备减少烟花数量）
        if (clickCount >= clickThreshold) {
            const fireworkCount = fireworkConfig.isMobile ? 1 : 3;
            for (let i = 0; i < fireworkCount; i++) {
                setTimeout(() => {
                    createFirework(
                        Math.random() * window.innerWidth,
                        Math.random() * window.innerHeight * 0.6 + window.innerHeight * 0.2
                    );
                }, i * 200);
            }
            clickCount = 0;
        }
    });
}

// 初始化祝福模式
function initBlessingMode() {
    const messageInput = document.getElementById('messageContent');
    if (!messageInput) return;
    
    // 监听输入，检测新年祝福关键词
    messageInput.addEventListener('input', function() {
        const content = this.value.toLowerCase();
        const blessingKeywords = ['新年', '快乐', '祝福', '祝愿', '幸福', '健康', '平安', '快乐', '美好', '希望', '2027'];
        
        const isBlessing = blessingKeywords.some(keyword => content.includes(keyword));
        
        if (isBlessing) {
            this.classList.add('blessing-input');
        } else {
            this.classList.remove('blessing-input');
        }
    });
}

// 初始化统计信息更新
function initStatisticsUpdate() {
    updateStatistics();
    setInterval(updateStatistics, 30000); // 每30秒更新一次
}

// 更新统计信息
function updateStatistics() {
    fetch('/api/stats')
        .then(response => response.json())
        .then(data => {
            const totalMessagesEl = document.getElementById('totalMessages');
            const blessingCountEl = document.getElementById('blessingCount');
            const uniqueVisitorsEl = document.getElementById('uniqueVisitors');
            
            if (totalMessagesEl) {
                animateNumber(totalMessagesEl, data.total_messages || 0);
            }
            if (blessingCountEl) {
                animateNumber(blessingCountEl, data.blessing_count || 0);
            }
            if (uniqueVisitorsEl) {
                animateNumber(uniqueVisitorsEl, data.unique_visitors || 0);
            }
        })
        .catch(error => {
            console.error('获取统计信息失败:', error);
        });
}

// 数字动画效果
function animateNumber(element, targetNumber) {
    const currentNumber = parseInt(element.textContent) || 0;
    const increment = targetNumber > currentNumber ? 1 : -1;
    const steps = Math.abs(targetNumber - currentNumber);
    
    if (steps === 0) return;
    
    const duration = 1000; // 1秒
    const stepTime = duration / steps;
    
    let current = currentNumber;
    const timer = setInterval(() => {
        current += increment;
        element.textContent = current;
        
        if (current === targetNumber) {
            clearInterval(timer);
        }
    }, stepTime);
}

// 触发新年庆祝特效
function triggerNewYearCelebration() {
    // 大型烟花秀（减少烟花数量和频率）
    const fireworkCount = fireworkConfig.isMobile ? 3 : 5;
    for (let i = 0; i < fireworkCount; i++) {
        setTimeout(() => {
            createFirework(
                Math.random() * window.innerWidth,
                Math.random() * window.innerHeight * 0.5 + window.innerHeight * 0.1
            );
        }, i * 600);
    }
    
    // 显示庆祝消息
    showCelebrationMessage();
}

// 显示庆祝消息
function showCelebrationMessage() {
    const message = document.createElement('div');
    message.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(45deg, #ff6b6b, #ffd93d);
        color: white;
        padding: 30px 50px;
        border-radius: 20px;
        font-size: 24px;
        font-weight: bold;
        text-align: center;
        z-index: 10000;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        animation: celebrationPulse 2s ease-in-out;
    `;
    message.textContent = '🎉 新年快乐！🎊';
    
    document.body.appendChild(message);
    
    // 3秒后移除消息
    setTimeout(() => {
        message.style.animation = 'fadeOut 1s ease-out';
        setTimeout(() => message.remove(), 1000);
    }, 3000);
}

// 页面加载完成后初始化特效
document.addEventListener('DOMContentLoaded', function() {
    // 延迟初始化，确保DOM完全加载
    setTimeout(initNewYearEffects, 500);
    
    // 添加CSS动画
    const style = document.createElement('style');
    style.textContent = `
        @keyframes celebrationPulse {
            0%, 100% { transform: translate(-50%, -50%) scale(1); }
            50% { transform: translate(-50%, -50%) scale(1.1); }
        }
        
        @keyframes fadeOut {
            to { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
        }
        
        .blessing-input {
            border-color: #ff6b6b !important;
            box-shadow: 0 0 10px rgba(255, 107, 107, 0.3) !important;
        }
        
        .firework-particle {
            transition: opacity 0.1s linear;
        }
    `;
    document.head.appendChild(style);
});

// 响应式处理
window.addEventListener('resize', function() {
    // 重新计算烟花容器
    const fireworks = document.getElementById('fireworks');
    if (fireworks) {
        fireworks.style.width = window.innerWidth + 'px';
        fireworks.style.height = window.innerHeight + 'px';
    }
});

// 导出函数供其他脚本使用
window.NewYearEffects = {
    createFirework,
    updateStatistics,
    triggerNewYearCelebration
};