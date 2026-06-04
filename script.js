// script.js — Team Spirit Gallery
// Лайки + модальное окно для просмотра изображений

(function() {
    // === ЛАЙКИ ===
    let likes = {};
    
    // Загрузка сохранённых лайков из localStorage
    function loadLikes() {
        const saved = localStorage.getItem('ts_gallery_likes');
        if (saved) {
            try {
                likes = JSON.parse(saved);
            } catch(e) { console.error(e); }
        }
    }
    
    // Сохранение лайков в localStorage
    function saveLikes() {
        localStorage.setItem('ts_gallery_likes', JSON.stringify(likes));
    }
    
    // Обновление отображения счётчиков лайков
    function updateLikeCounters() {
        document.querySelectorAll('.like-btn').forEach(btn => {
            const id = btn.getAttribute('data-id');
            const countSpan = btn.querySelector('.like-count');
            if (id && countSpan) {
                const currentLikes = likes[id] || 0;
                countSpan.textContent = currentLikes;
                
                const icon = btn.querySelector('i');
                if (icon) {
                    if (currentLikes > 0) {
                        icon.classList.remove('far');
                        icon.classList.add('fas');
                        btn.classList.add('liked');
                    } else {
                        icon.classList.remove('fas');
                        icon.classList.add('far');
                        btn.classList.remove('liked');
                    }
                }
            }
        });
        
        // Обновление общей статистики
        const totalLikesSpan = document.getElementById('total-likes');
        if (totalLikesSpan) {
            const total = Object.values(likes).reduce((sum, val) => sum + val, 0);
            totalLikesSpan.textContent = total;
        }
    }
    
    // Обработчик нажатия на лайк
    function handleLike(btn, id) {
        const countSpan = btn.querySelector('.like-count');
        if (!countSpan) return;
        
        let current = likes[id] || 0;
        
        // Если лайк уже есть — убираем, если нет — ставим 1
        if (current === 1) {
            current = 0;
        } else {
            current = 1;
        }
        
        likes[id] = current;
        saveLikes();
        updateLikeCounters();
    }
    
    // === МОДАЛЬНОЕ ОКНО ДЛЯ КАРТИНОК ===
    function createModal() {
        // Создаём структуру модального окна, если её ещё нет
        if (document.querySelector('.image-modal')) return;
        
        const modal = document.createElement('div');
        modal.className = 'image-modal';
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-container">
                <button class="modal-close">&times;</button>
                <img class="modal-image" src="" alt="Full size">
                <div class="modal-caption"></div>
            </div>
        `;
        document.body.appendChild(modal);
        
        const overlay = modal.querySelector('.modal-overlay');
        const closeBtn = modal.querySelector('.modal-close');
        
        function closeModal() {
            modal.classList.remove('active');
        }
        
        overlay.addEventListener('click', closeModal);
        closeBtn.addEventListener('click', closeModal);
        
        // Закрытие по Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                closeModal();
            }
        });
    }
    
    function initModal() {
        createModal();
        const modal = document.querySelector('.image-modal');
        const modalImage = modal?.querySelector('.modal-image');
        const modalCaption = modal?.querySelector('.modal-caption');
        
        // Вешаем обработчики на все кнопки увеличения
        document.querySelectorAll('.zoom-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const card = btn.closest('.image-card');
                if (!card) return;
                
                const img = card.querySelector('.gallery-img');
                const title = card.querySelector('.image-title')?.textContent || '';
                const desc = card.querySelector('.image-description')?.textContent || '';
                
                if (img && modalImage) {
                    modalImage.src = img.src;
                    modalImage.alt = img.alt || title;
                    if (modalCaption) {
                        modalCaption.innerHTML = `<strong>${title}</strong><br>${desc.substring(0, 150)}${desc.length > 150 ? '...' : ''}`;
                    }
                    modal.classList.add('active');
                }
            });
        });
    }
    
    // === ФИЛЬТРАЦИЯ ===
    function initFilters() {
        const filterBtns = document.querySelectorAll('.filter-btn');
        const galleryItems = document.querySelectorAll('.image-card');
        
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const filter = btn.getAttribute('data-filter');
                
                // Обновляем активный класс у кнопок
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Фильтруем карточки
                galleryItems.forEach(item => {
                    if (filter === 'all') {
                        item.classList.remove('hidden');
                    } else {
                        const category = item.getAttribute('data-category');
                        if (category === filter) {
                            item.classList.remove('hidden');
                        } else {
                            item.classList.add('hidden');
                        }
                    }
                });
            });
        });
    }
    
    // === ПЕРЕКЛЮЧЕНИЕ СЕТКА / СПИСОК ===
    function initViewToggle() {
        const gridBtn = document.getElementById('grid-view');
        const listBtn = document.getElementById('list-view');
        const galleryGrid = document.querySelector('.gallery-grid');
        
        if (!gridBtn || !listBtn || !galleryGrid) return;
        
        gridBtn.addEventListener('click', () => {
            galleryGrid.classList.remove('list-view');
            gridBtn.classList.add('active');
            listBtn.classList.remove('active');
        });
        
        listBtn.addEventListener('click', () => {
            galleryGrid.classList.add('list-view');
            listBtn.classList.add('active');
            gridBtn.classList.remove('active');
        });
    }
    
    // === УСТАНОВКА ТЕКУЩЕГО ГОДА В ФУТЕРЕ ===
    function setCurrentYear() {
        const yearSpan = document.getElementById('current-year');
        if (yearSpan) {
            yearSpan.textContent = new Date().getFullYear();
        }
    }
    
    // === СЧЁТЧИК ИГРОКОВ ===
    function updatePlayersCounter() {
        const counterSpan = document.getElementById('image-counter');
        if (counterSpan) {
            const playersCount = document.querySelectorAll('.image-card').length;
            counterSpan.textContent = playersCount;
        }
    }
    
    // === ИНИЦИАЛИЗАЦИЯ ВСЕГО ===
    function init() {
        loadLikes();
        updateLikeCounters();
        updatePlayersCounter();
        setCurrentYear();
        initFilters();
        initViewToggle();
        initModal();
        
        // Вешаем обработчики лайков
        document.querySelectorAll('.like-btn').forEach(btn => {
            btn.removeEventListener('click', () => {});
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.getAttribute('data-id');
                if (id) handleLike(btn, id);
            });
        });
    }
    
    // Запускаем после полной загрузки DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
