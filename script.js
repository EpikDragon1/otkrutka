// Загружаем имена и поздравления при старте
let names = [];
let greetings = {};

// Маппинг вариантов имён на основные имена
const nameMapping = {
    "анна": "Анна",
    "аня": "Анна",
    "анюта": "Анна",
    "анечка": "Анна",
    "анютка": "Анна",
    "анюся": "Анна",
    "анюсья": "Анна",
    "анютик": "Анна",
    "олечка": "Оля",
    "оленька": "Оля",
    "оля": "Оля",
    "оленек": "Оля",
    "оленушка": "Оля",
    "оленчик": "Оля",
    "олюня": "Оля",
    "олюся": "Оля",
    "виолетта": "Виолета",
    "виолета": "Виолета",
    "тата": "Виолета",
    "вио": "Виолета",
    "виолеточка": "Виолета",
    "violetta": "Виолета",
    "артем": "Артем",
    "тема": "Артем",
    "арт": "Артем",
    "артём": "Артем"
};

async function loadData() {
    try {
        const [namesRes, greetingsRes] = await Promise.all([
            fetch('names.txt'),
            fetch('greetings.json')
        ]);
        
        const namesText = await namesRes.text();
        names = namesText.split('\n').map(n => n.trim()).filter(n => n.length > 0);
        
        greetings = await greetingsRes.json();
        
        console.log('Данные загружены. Имена:', names);
    } catch (error) {
        console.error('Ошибка загрузки данных:', error);
        document.getElementById('errorMsg').textContent = 'Ошибка загрузки. Обновите страницу.';
    }
}

// Нормализуем имя (убираем лишнее, приводим к нижнему регистру)
function normalizeName(name) {
    return name.trim().toLowerCase();
}

// Проверка имени и показ поздравления
function checkName() {
    const input = document.getElementById('nameInput');
    const errorMsg = document.getElementById('errorMsg');
    const rawName = input.value.trim();
    const normalizedName = normalizeName(rawName);
    
    errorMsg.textContent = '';
    
    if (!normalizedName) {
        errorMsg.textContent = 'Пожалуйста, введи своё имя!';
        return;
    }
    
    // Проверяем, есть ли имя в маппинге
    const mainName = nameMapping[normalizedName];
    
    if (!mainName) {
        errorMsg.textContent = `Имя "${rawName}" не найдено. Проверь правильность написания!`;
        return;
    }
    
    // Получаем поздравление
    const greeting = greetings[mainName];
    
    if (!greeting) {
        errorMsg.textContent = `Для тебя ещё нет поздравления. Загляни позже!`;
        return;
    }
    
    // Показываем поздравление с основным именем
    showGreeting(mainName, greeting);
}

// Показ экрана поздравления
function showGreeting(name, greeting) {
    document.getElementById('nameScreen').classList.add('hidden');
    document.getElementById('greetingScreen').classList.remove('hidden');
    
    document.getElementById('greetingName').textContent = `С Новым Годом, ${name}! 🎉`;
    
    const content = document.getElementById('greetingContent');
    content.innerHTML = '';
    
    // Разбиваем поздравление на абзацы
    const paragraphs = greeting.split('\n').filter(p => p.trim().length > 0);
    paragraphs.forEach((para, index) => {
        const p = document.createElement('p');
        p.textContent = para;
        p.style.animationDelay = `${index * 0.1}s`;
        content.appendChild(p);
    });
}

// Вернуться к вводу имени
function goBack() {
    document.getElementById('greetingScreen').classList.add('hidden');
    document.getElementById('nameScreen').classList.remove('hidden');
    document.getElementById('nameInput').value = '';
    document.getElementById('nameInput').focus();
}

// Enter для отправки
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    startCountdown();
    
    document.getElementById('nameInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            checkName();
        }
    });
    
    // Фокус на поле ввода
    setTimeout(() => {
        document.getElementById('nameInput').focus();
    }, 500);
});

// Обратный отсчёт до Нового Года
function startCountdown() {
    const now = new Date();
    let newYear = new Date(now.getFullYear() + 1, 0, 1);
    
    // Если сейчас 31 декабря и время уже после полуночи 1 января
    if (now.getMonth() === 0 && now.getDate() === 1) {
        document.getElementById('countdown').innerHTML = '<div class="countdown-title" style="font-size:1.3em; color:#f7c948;">🎉 С Новым Годом! 🎉</div>';
        return;
    }
    
    function update() {
        const now = new Date();
        const diff = newYear - now;
        
        if (diff <= 0) {
            document.getElementById('countdown').innerHTML = '<div class="countdown-title" style="font-size:1.3em; color:#f7c948;">🎉 С Новым Годом! 🎉</div>';
            return;
        }
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        document.getElementById('days').textContent = String(days).padStart(2, '0');
        document.getElementById('hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
    }
    
    update();
    setInterval(update, 1000);
}

// ===== Снеговик с перетаскиванием =====
function initSnowman() {
    const snowman = document.getElementById('snowman');
    if (!snowman) return;
    
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let startLeft = 0;
    let startTop = 0;
    let fallThreshold = 100;
    let hasMoved = false;
    
    // Получаем начальную позицию
    const getStartPos = (e) => {
        if (e.touches) {
            return { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
        return { x: e.clientX, y: e.clientY };
    };
    
    const onStart = (e) => {
        e.preventDefault();
        isDragging = true;
        hasMoved = false;
        const pos = getStartPos(e);
        startX = pos.x;
        startY = pos.y;
        
        // Получаем текущую позицию снеговика
        const rect = snowman.getBoundingClientRect();
        startLeft = rect.left;
        startTop = rect.top;
        
        snowman.classList.add('dragging');
    };
    
    const onMove = (e) => {
        if (!isDragging) return;
        e.preventDefault();
        
        const pos = getStartPos(e);
        
        // Вычисляем смещение
        let deltaX = pos.x - startX;
        let deltaY = pos.y - startY;
        
        // Проверяем, двигается ли вообще
        if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
            hasMoved = true;
        }
        
        // Новая позиция
        let newLeft = startLeft + deltaX;
        let newTop = startTop + deltaY;
        
        // Ограничиваем границами экрана
        const snowmanWidth = snowman.offsetWidth;
        const snowmanHeight = snowman.offsetHeight;
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        
        // Не даём выйти за границы
        newLeft = Math.max(0, Math.min(screenWidth - snowmanWidth, newLeft));
        newTop = Math.max(0, Math.min(screenHeight - snowmanHeight, newTop));
        
        // Применяем новую позицию
        snowman.style.left = newLeft + 'px';
        snowman.style.right = 'auto';
        snowman.style.top = newTop + 'px';
        snowman.style.bottom = 'auto';
    };
    
    const onEnd = (e) => {
        if (!isDragging) return;
        isDragging = false;
        snowman.classList.remove('dragging');
        
        // Если не двигали — ничего не делаем
        if (!hasMoved) return;
        
        // Получаем текущую позицию относительно начальной
        const currentRect = snowman.getBoundingClientRect();
        const deltaY = startTop - currentRect.top;
        
        // Если подняли выше порога — снеговик "падает"
        if (deltaY > fallThreshold) {
            snowman.classList.add('falling');
            
            // Через 1.5 секунды возвращаем на место
            setTimeout(() => {
                snowman.classList.remove('falling');
                snowman.style.left = '';
                snowman.style.right = '10px';
                snowman.style.top = '';
                snowman.style.bottom = '100px';
                snowman.classList.add('returning');
                
                setTimeout(() => {
                    snowman.classList.remove('returning');
                }, 500);
            }, 1500);
        }
        // Если не упал — остаётся на новой позиции
    };
    
    // Touch events
    snowman.addEventListener('touchstart', onStart, { passive: false });
    snowman.addEventListener('touchmove', onMove, { passive: false });
    snowman.addEventListener('touchend', onEnd);
    
    // Mouse events
    snowman.addEventListener('mousedown', onStart);
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onEnd);
}

// Инициализируем снеговика при загрузке
document.addEventListener('DOMContentLoaded', () => {
    initSnowman();
});
