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
    "violetta": "Виолета"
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
    
    // Запускаем конфетти
    setTimeout(createConfetti, 300);
}

// Вернуться к вводу имени
function goBack() {
    document.getElementById('greetingScreen').classList.add('hidden');
    document.getElementById('nameScreen').classList.remove('hidden');
    document.getElementById('nameInput').value = '';
    document.getElementById('nameInput').focus();
}

// Создаём конфетти
function createConfetti() {
    const container = document.getElementById('confetti');
    container.innerHTML = '';
    
    const colors = ['#ff6b6b', '#f7c948', '#667eea', '#764ba2', '#ff9ff3', '#54a0ff', '#5f27cd', '#01a3a4'];
    const shapes = ['■', '●', '▲', '★', '♦'];
    
    for (let i = 0; i < 60; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti-piece';
        confetti.textContent = shapes[Math.floor(Math.random() * shapes.length)];
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.color = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.fontSize = (Math.random() * 15 + 8) + 'px';
        confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
        confetti.style.animationDelay = Math.random() * 2 + 's';
        container.appendChild(confetti);
    }
    
    // Удаляем конфетти через 5 секунд
    setTimeout(() => {
        container.innerHTML = '';
    }, 5000);
}

// Сохраняем скриншот
async function saveScreenshot() {
    const captureArea = document.getElementById('captureArea');
    const saveBtn = document.querySelector('.save-btn');
    
    saveBtn.textContent = '⏳ Сохраняю...';
    saveBtn.disabled = true;
    
    // Включаем фон для скриншота
    captureArea.classList.add('capture-ready');
    
    try {
        const canvas = await html2canvas(captureArea, {
            scale: 2,
            backgroundColor: null,
            useCORS: true,
            logging: false,
            allowTaint: true
        });
        
        // Конвертируем в изображение
        canvas.toBlob((blob) => {
            // Создаём ссылку для скачивания
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'ny-greeting.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            // Убираем фон обратно
            captureArea.classList.remove('capture-ready');
            
            saveBtn.textContent = '✅ Сохранено!';
            setTimeout(() => {
                saveBtn.textContent = '📸 Сохранить открытку';
                saveBtn.disabled = false;
            }, 2000);
        }, 'image/png');
        
    } catch (error) {
        console.error('Ошибка сохранения:', error);
        captureArea.classList.remove('capture-ready');
        saveBtn.textContent = '❌ Ошибка';
        setTimeout(() => {
            saveBtn.textContent = '📸 Сохранить открытку';
            saveBtn.disabled = false;
        }, 2000);
    }
}

// Enter для отправки
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    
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
