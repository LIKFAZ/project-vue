const { createApp, ref, computed, onMounted } = Vue;
const { createVuetify } = Vuetify;

// Инициализация Vuetify
const vuetify = createVuetify({
    theme: {
        defaultTheme: 'light'
    }
});

// Создаем приложение Vue
createApp({
    setup() {
        // Состояние приложения
        const tasks = ref([
            {
                id: 1,
                title: 'Изучить Vuetify',
                description: 'Изучить основные компоненты фреймворка',
                priority: 'high',
                date: new Date().toISOString().split('T')[0],
                completed: false
            },
            {
                id: 2,
                title: 'Купить продукты',
                description: 'Молоко, хлеб, яйца',
                priority: 'medium',
                date: new Date().toISOString().split('T')[0],
                completed: true
            },
            {
                id: 3,
                title: 'Запланировать отпуск',
                description: 'Выбрать даты и место отдыха',
                priority: 'low',
                date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
                completed: false
            }
        ]);
        
        // UI состояние
        const showDialog = ref(false);
        const search = ref('');
        const filter = ref('all');
        const editingTask = ref(null);
        
        // Текущая задача для формы
        const currentTask = ref({
            id: null,
            title: '',
            description: '',
            priority: 'medium',
            date: new Date().toISOString().split('T')[0]
        });
        
        // Вычисляемые свойства
        const completedCount = computed(() => {
            return tasks.value.filter(t => t.completed).length;
        });
        
        const activeCount = computed(() => {
            return tasks.value.filter(t => !t.completed).length;
        });
        
        const filteredTasks = computed(() => {
            let filtered = [...tasks.value];
            
            // Поиск
            if (search.value) {
                const searchLower = search.value.toLowerCase();
                filtered = filtered.filter(task => 
                    task.title.toLowerCase().includes(searchLower) ||
                    (task.description && task.description.toLowerCase().includes(searchLower))
                );
            }
            
            // Фильтрация
            switch (filter.value) {
                case 'active':
                    filtered = filtered.filter(task => !task.completed);
                    break;
                case 'completed':
                    filtered = filtered.filter(task => task.completed);
                    break;
                case 'high':
                    filtered = filtered.filter(task => task.priority === 'high');
                    break;
            }
            
            return filtered;
        });
        
        const formattedDate = computed({
            get() {
                if (!currentTask.value.date) return '';
                return new Date(currentTask.value.date).toLocaleDateString('ru-RU');
            },
            set(value) {
                currentTask.value.date = value;
            }
        });
        
        // Методы
        function formatDate(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            const today = new Date();
            
            if (date.toDateString() === today.toDateString()) {
                return 'Сегодня';
            } else {
                return date.toLocaleDateString('ru-RU', {
                    day: 'numeric',
                    month: 'short'
                });
            }
        }
        
        function getPriorityColor(priority) {
            switch (priority) {
                case 'high': return 'red';
                case 'medium': return 'orange';
                case 'low': return 'green';
                default: return 'grey';
            }
        }
        
        function getPriorityLabel(priority) {
            switch (priority) {
                case 'high': return 'Высокий';
                case 'medium': return 'Средний';
                case 'low': return 'Низкий';
                default: return '';
            }
        }
        
        function toggleTask(taskId) {
            const task = tasks.value.find(t => t.id === taskId);
            if (task) {
                task.completed = !task.completed;
                saveToLocalStorage();
            }
        }
        
        function editTask(task) {
            currentTask.value = { ...task };
            editingTask.value = true;
            showDialog.value = true;
        }
        
        function saveTask() {
            if (!currentTask.value.title.trim()) return;
            
            if (editingTask.value) {
                // Обновление существующей задачи
                const index = tasks.value.findIndex(t => t.id === currentTask.value.id);
                if (index !== -1) {
                    tasks.value[index] = { ...currentTask.value };
                }
            } else {
                // Добавление новой задачи
                const newId = tasks.value.length > 0 ? Math.max(...tasks.value.map(t => t.id)) + 1 : 1;
                currentTask.value.id = newId;
                currentTask.value.completed = false;
                tasks.value.push({ ...currentTask.value });
            }
            
            closeDialog();
            saveToLocalStorage();
        }
        
        function deleteTask(taskId) {
            if (confirm('Удалить задачу?')) {
                tasks.value = tasks.value.filter(t => t.id !== taskId);
                saveToLocalStorage();
            }
        }
        
        function closeDialog() {
            showDialog.value = false;
            editingTask.value = null;
            currentTask.value = {
                id: null,
                title: '',
                description: '',
                priority: 'medium',
                date: new Date().toISOString().split('T')[0]
            };
        }
        
        // LocalStorage методы
        function saveToLocalStorage() {
            localStorage.setItem('simpleTasks', JSON.stringify(tasks.value));
        }
        
        function loadFromLocalStorage() {
            const saved = localStorage.getItem('simpleTasks');
            if (saved) {
                tasks.value = JSON.parse(saved);
            }
        }
        
        // Хуки жизненного цикла
        onMounted(() => {
            loadFromLocalStorage();
        });
        
        return {
            // Реактивные данные
            tasks,
            showDialog,
            search,
            filter,
            editingTask,
            currentTask,
            
            // Вычисляемые свойства
            completedCount,
            activeCount,
            filteredTasks,
            formattedDate,
            
            // Методы
            formatDate,
            getPriorityColor,
            getPriorityLabel,
            toggleTask,
            editTask,
            saveTask,
            deleteTask,
            closeDialog
        };
    }
})
.use(vuetify)
.mount('#app');