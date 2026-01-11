// --- V17: 全局数据结构 (多班级支持) ---

// 初始数据结构 - 仅在本地存储无数据时使用
let rules = {
    reward: [
        { name: "主动帮忙", points: 5 },
        { name: "回答正确", points: 3 },
        { name: "作业优秀", points: 10 },
        { name: "纪律良好", points: 2 },
        { name: "帮助同学", points: 8 },
    ],
    penalty: [
        { name: "作业未交", points: -10 },
        { name: "课堂说话", points: -3 },
        { name: "打闹/吵架", points: -5 },
        { name: "迟到", points: -5 },
        { name: "工具未带", points: -2 },
    ]
};

let rewards = [
    { id: 1, name: "自主选同桌", icon: "fas fa-chair", price: 50 },
    { id: 2, name: "当一天班长", icon: "fas fa-crown", price: 40 },
    { id: 3, name: "一日换座位券", icon: "fas fa-exchange-alt", price: 30 },
    { id: 4, name: "一日明星券", icon: "fas fa-star", price: 20 },
    { id: 5, name: "免值日一次", icon: "fas fa-trash-alt", price: 20 },
    { id: 6, name: "免回答问题一次", icon: "fas fa-question-circle", price: 15 },
    { id: 7, name: "免减分一次", icon: "fas fa-shield-alt", price: 50 },
    { id: 8, name: "免责一次", icon: "fas fa-hand-holding-heart", price: 60 },
    { id: 9, name: "优先排队", icon: "fas fa-users", price: 10 },
];

let classes = [
    {
        id: 1,
        name: "三年二班 (默认)",
        students: [
            { id: 1, name: "李小明", photo: "https://i.ibb.co/nL4vL2s/student-default.jpg", totalPoints: 100, availablePoints: 80, color: "color-1", log: [] },
            { id: 2, name: "王美丽", photo: "https://i.ibb.co/nL4vL2s/student-default.jpg", totalPoints: 90, availablePoints: 90, color: "color-2", log: [] },
            { id: 3, name: "张三丰", photo: "https://i.ibb.co/nL4vL2s/student-default.jpg", totalPoints: 120, availablePoints: 120, color: "color-3", log: [] },
            { id: 4, name: "赵子龙", photo: "https://i.ibb.co/nL4vL2s/student-default.jpg", totalPoints: 70, availablePoints: 50, color: "color-4", log: [] },
            { id: 5, name: "钱多多", photo: "https://i.ibb.co/nL4vL2s/student-default.jpg", totalPoints: 85, availablePoints: 85, color: "color-5", log: [] },
        ],
        logs: [
            { studentId: 1, type: 'op', points: 5, reason: '积极回答', timestamp: Date.now() - 100000000 },
            { studentId: 2, type: 'reward', points: -30, reason: '兑换奖品A', timestamp: Date.now() - 50000000 },
            { studentId: 3, type: 'op', points: 10, reason: '作业优秀', timestamp: Date.now() - 20000000 },
            { studentId: 1, type: 'op', points: -10, reason: '作业未交', timestamp: Date.now() - 10000000 },
        ]
    }
];

let activeClassId = 1; 
let selectedStudentId = null; 
let selectedStudentsForBatch = []; 
let isCalling = false;
let currentSelectedIcon = 'fas fa-question-circle'; 
const availableIcons = [ 
    'fas fa-star', 'fas fa-crown', 'fas fa-trophy', 'fas fa-chair', 
    'fas fa-exchange-alt', 'fas fa-gem', 'fas fa-ticket-alt', 'fas fa-gift',
    'fas fa-cookie-bite', 'fas fa-trash-alt', 'fas fa-medal', 'fas fa-hand-holding-heart', 
    'fas fa-mug-hot', 'fas fa-pencil-alt', 'fas fa-envelope', 'fas fa-bell',
    'fas fa-seedling', 'fas fa-sun', 'fas fa-plane', 'fas fa-book', 'fas fa-basketball-ball'
];

// --- V17 新增：数据持久化函数 ---

/**
 * 将当前所有核心数据保存到浏览器本地存储 (localStorage)。
 * 每次操作后都应该调用此函数。
 */
function saveData() {
    const dataToStore = {
        classes: classes,
        rules: rules,
        rewards: rewards
    };
    try {
        localStorage.setItem('pointSystemData', JSON.stringify(dataToStore));
    } catch (e) {
        console.error("保存本地存储数据失败:", e);
        // 如果存储失败，给用户提示
        alert("数据保存失败！可能是浏览器存储空间不足或隐私设置限制。");
    }
}

/**
 * 从浏览器本地存储加载数据，若无则使用初始数据。
 * @returns {object} 包含 classes, rules, rewards 的数据对象
 */
function loadData() {
    const storedData = localStorage.getItem('pointSystemData');
    if (storedData) {
        try {
            const data = JSON.parse(storedData);
            // 确保加载的数据结构完整
            return {
                classes: data.classes || [],
                rules: data.rules || rules, // 如果没有存储规则，使用初始规则
                rewards: data.rewards || rewards 
            };
        } catch (e) {
            console.error("加载本地存储数据失败:", e);
        }
    }
    
    // 如果没有本地数据或加载失败，使用初始数据
    return {
        classes: classes,
        rules: rules,
        rewards: rewards
    };
}

// 在系统启动时加载数据，覆盖初始变量
const initialData = loadData();
classes = initialData.classes;
rules = initialData.rules;
rewards = initialData.rewards;

// 确保至少有一个班级
if (classes.length === 0) {
    classes = [
        {
            id: 1,
            name: "三年二班 (默认)",
            students: [], 
            logs: []
        }
    ];
    activeClassId = 1;
} else {
    // 确保 activeClassId 仍然有效
    if (!classes.find(c => c.id === activeClassId)) {
        activeClassId = classes[0].id;
    }
}


// --- V15 核心辅助函数 ---

/** 获取当前激活的班级对象 */
function getActiveClass() {
    return classes.find(c => c.id === activeClassId);
}

/** 获取当前激活的班级的所有学生 */
function getStudents() {
    const activeClass = getActiveClass();
    return activeClass ? activeClass.students : [];
}

/** 获取当前激活的班级的所有日志 */
function getLogs() {
    const activeClass = getActiveClass();
    return activeClass ? activeClass.logs : [];
}

/** 在当前班级中查找学生 */
function findStudent(id) {
    return getStudents().find(s => s.id === id);
}

/** 渲染所有班级依赖的视图 */
function renderAllClassDependentViews() {
    renderStudentGrid(); 
    renderRanking();     
    updateAuctionSelects();
    renderCalledStudents();
    populateLogFilters();  
    updateClassSwitcher();
}

// --- 通用视图切换和初始化 ---

function switchView(viewName) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active-view');
    });
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    const activeView = document.getElementById(`view-${viewName}`);
    const activeNavBtn = document.querySelector(`.nav-btn[data-view="${viewName}"]`);

    if (activeView) {
        activeView.classList.add('active-view');
        if (activeNavBtn) activeNavBtn.classList.add('active');
        
        // 渲染逻辑
        if (viewName === 'home') {
            renderStudentGrid();
        }
        if (viewName === 'ranking') renderRanking();
        if (viewName === 'auction') { 
            renderRewardCards('large'); 
            updateAuctionSelects(); 
        }
        if (viewName === 'caller') renderCalledStudents();
        if (viewName === 'log-view') { 
            populateLogFilters(); 
            renderFullLog(); 
        }
        if (viewName === 'settings') { 
            renderRewardSettings(); 
            renderRuleSettings(); 
            renderStudentManagement(); 
            renderClassManagement(); 
        }
    }
}

function init() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            switchView(e.currentTarget.getAttribute('data-view'));
        });
    });

    // 绑定模态框关闭事件
    document.querySelector('.close-btn').addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === document.getElementById('points-modal')) {
            closeModal();
        }
    });

    updateClassSwitcher(); 
    switchView('home'); 
}

// --- V15: 班级切换器逻辑 ---

function updateClassSwitcher() {
    const classSelect = document.getElementById('active-class-select');
    const classNameDisplay = document.getElementById('class-name-display');

    classSelect.innerHTML = '';
    
    classes.forEach(c => {
        const option = document.createElement('option');
        option.value = c.id;
        option.textContent = c.name;
        classSelect.appendChild(option);
    });
    
    classSelect.value = activeClassId;
    classNameDisplay.textContent = `(${getActiveClass().name})`;

    classSelect.removeEventListener('change', handleClassSwitch);
    classSelect.addEventListener('change', handleClassSwitch);
}

function handleClassSwitch(e) {
    const newId = parseInt(e.target.value);
    switchClass(newId);
}

/** 切换当前激活的班级 */
function switchClass(newClassId) {
    activeClassId = newClassId;
    renderAllClassDependentViews();
    
    const studentTitle = document.querySelector('.student-list-settings-box h4');
    if (studentTitle) {
        studentTitle.innerHTML = `<i class="fas fa-user-friends"></i> 学生名单管理 (班级: ${getActiveClass().name})`;
    }
    
    alert(`已切换到班级: ${getActiveClass().name}`);
}

// --- V15: 班级管理逻辑 ---

/** 渲染班级管理列表 (#view-settings) */
function renderClassManagement() {
    const listContainer = document.getElementById('current-class-list');
    listContainer.innerHTML = '';
    
    classes.forEach(cls => {
        const item = document.createElement('div');
        item.className = 'current-class-item';
        item.setAttribute('data-id', cls.id);
        
        const isCurrent = cls.id === activeClassId;
        const currentTag = isCurrent ? '<span style="color: var(--color-primary); font-size: 0.8em; margin-left: 10px;">(当前)</span>' : '';
        
        item.innerHTML = `
            <div class="class-info-section">
                <input type="text" value="${cls.name}" data-original-name="${cls.name}" data-id="${cls.id}" class="class-name-input" style="font-weight: bold;">
                ${currentTag}
            </div>
            <div class="class-actions">
                <button class="action-btn primary-btn save-class-btn" data-id="${cls.id}" style="display: none;">保存</button>
                <button class="action-btn danger-btn delete-class-btn" data-id="${cls.id}" ${isCurrent || classes.length <= 1 ? 'disabled' : ''}><i class="fas fa-trash-alt"></i> 删除</button>
            </div>
        `;
        listContainer.appendChild(item);
    });
    
    bindClassEditEvents();
}

/** 绑定班级编辑和删除事件 */
function bindClassEditEvents() {
    const listContainer = document.getElementById('current-class-list');

    // 1. 监听输入变化和保存 (编辑班级名称)
    listContainer.querySelectorAll('.class-name-input').forEach(input => {
        const saveBtn = input.closest('.current-class-item').querySelector('.save-class-btn');
        
        input.addEventListener('input', () => {
            if (input.value.trim() !== input.getAttribute('data-original-name')) {
                saveBtn.style.display = 'inline-block';
            } else {
                saveBtn.style.display = 'none';
            }
        });
        
        saveBtn.addEventListener('click', (e) => {
            const classId = parseInt(e.target.closest('button').getAttribute('data-id'));
            const newName = input.value.trim();
            editClassName(classId, newName);
            saveBtn.style.display = 'none';
            input.setAttribute('data-original-name', newName); 
        });
    });

    // 2. 监听删除按钮
    listContainer.querySelectorAll('.delete-class-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const classId = parseInt(e.target.closest('button').getAttribute('data-id'));
            const cls = classes.find(c => c.id === classId);
            if (confirm(`确定要删除班级 "${cls.name}" 吗？该班级的所有学生和记录都将永久丢失！`)) {
                deleteClass(classId);
            }
        });
    });
}

/** 执行编辑班级名称 */
function editClassName(classId, newName) {
    const cls = classes.find(c => c.id === classId);
    if (cls) {
        cls.name = newName;
        alert(`班级名称已更新为 ${newName}。`);
        updateClassSwitcher(); 
        renderClassManagement(); 
        saveData(); // V17: 保存数据
    }
}

/** 执行删除班级 */
function deleteClass(classId) {
    if (classes.length <= 1) {
        alert("必须至少保留一个班级！");
        return;
    }
    
    classes = classes.filter(c => c.id !== classId);
    alert(`班级 ID:${classId} 已被永久删除。`);
    
    if (activeClassId === classId) {
        activeClassId = classes[0].id; 
        switchClass(activeClassId);
    } else {
        updateClassSwitcher();
        renderClassManagement();
    }
    saveData(); // V17: 保存数据
}

/** 执行添加新班级 */
function addNewClass() {
    const nameInput = document.getElementById('new-class-name');
    const name = nameInput.value.trim();
    
    if (!name) {
        alert("请输入班级名称。");
        return;
    }
    
    const newId = classes.length > 0 ? Math.max(...classes.map(c => c.id)) + 1 : 1;
    
    const newClass = {
        id: newId,
        name: name,
        students: [],
        logs: []
    };
    
    classes.push(newClass);
    nameInput.value = '';
    
    switchClass(newId);
    renderClassManagement(); 
    alert(`成功添加新班级: ${name}，并已自动切换。`);
    saveData(); // V17: 保存数据
}


// --- 积分卡片和模态框 ---

/** 渲染学生卡片网格 (#view-home) */
function renderStudentGrid() {
    const gridContainer = document.getElementById('student-grid');
    gridContainer.innerHTML = '';
    
    selectedStudentsForBatch = []; 
    updateBatchInfo();

    getStudents().forEach(student => {
        const card = document.createElement('div');
        card.className = `student-card ${student.color}`;
        card.setAttribute('data-id', student.id);
        
        const isSelected = selectedStudentsForBatch.includes(student.id);
        if (isSelected) card.classList.add('selected-for-batch');

        card.innerHTML = `
            <div class="student-name">${student.name}</div>
            <div class="points-display">
                <span class="available-points"><i class="fas fa-sparkles"></i> 可用积分: ${student.availablePoints}</span>
            </div>
            <div class="batch-select-box"><input type="checkbox" data-id="${student.id}" class="batch-selector" ${isSelected ? 'checked' : ''}></div>
        `;
        
        card.addEventListener('click', (e) => {
            if (!e.target.classList.contains('batch-selector')) {
                openPointsModal(student.id);
            }
        });
        
        const selector = card.querySelector('.batch-selector');
        selector.addEventListener('change', (e) => {
            e.stopPropagation(); 
            const id = parseInt(e.target.getAttribute('data-id'));
            if (e.target.checked) {
                if (!selectedStudentsForBatch.includes(id)) {
                    selectedStudentsForBatch.push(id);
                }
                card.classList.add('selected-for-batch');
            } else {
                selectedStudentsForBatch = selectedStudentsForBatch.filter(sid => sid !== id);
                card.classList.remove('selected-for-batch');
            }
            updateBatchInfo();
        });

        gridContainer.appendChild(card);
    });
    
    renderBatchRuleButtons();
}

/** 打开积分操作模态框 */
function openPointsModal(studentId) {
    const student = findStudent(studentId);
    if (!student) return;

    selectedStudentId = studentId;
    document.getElementById('modal-student-name').textContent = student.name;
    document.getElementById('modal-total-points').textContent = student.totalPoints;
    document.getElementById('modal-available-points').textContent = student.availablePoints;
    
    document.getElementById('mode-reward').classList.add('active');
    document.getElementById('mode-penalty').classList.remove('active');

    renderRuleButtons('reward');
    renderModalLog(studentId);
    document.getElementById('points-modal').style.display = 'block';
}

/** 关闭积分操作模态框 */
function closeModal() {
    document.getElementById('points-modal').style.display = 'none';
    selectedStudentId = null;
    document.getElementById('custom-points-value').value = '';
    document.getElementById('custom-op-reason').value = '';
}

/** 渲染规则按钮 (用于模态框) */
function renderRuleButtons(mode) {
    const rulesContainer = document.getElementById('rules-container');
    rulesContainer.innerHTML = '';
    
    const currentRules = mode === 'reward' ? rules.reward : rules.penalty;
    const btnClass = mode === 'reward' ? 'reward' : 'penalty';

    currentRules.forEach(rule => {
        const btn = document.createElement('button');
        btn.className = `rule-btn ${btnClass}`;
        const sign = rule.points > 0 ? '+' : '';
        btn.innerHTML = `<span class="rule-points">${sign}${Math.abs(rule.points)}</span> ${rule.name}`;
        
        btn.addEventListener('click', () => {
            updatePoints(selectedStudentId, rule.points, rule.name, 'op');
            closeModal();
        });
        rulesContainer.appendChild(btn);
    });
}

// 模态框模式切换
document.getElementById('points-modal').addEventListener('click', (e) => {
    if (e.target.id === 'mode-reward') {
        document.getElementById('mode-reward').classList.add('active');
        document.getElementById('mode-penalty').classList.remove('active');
        renderRuleButtons('reward');
        document.getElementById('custom-points-value').value = ''; 
    }
    if (e.target.id === 'mode-penalty') {
        document.getElementById('mode-penalty').classList.add('active');
        document.getElementById('mode-reward').classList.remove('active');
        renderRuleButtons('penalty');
        document.getElementById('custom-points-value').value = ''; 
    }
});

// 执行自定义操作
document.getElementById('execute-custom-op').addEventListener('click', () => {
    let points = parseInt(document.getElementById('custom-points-value').value);
    const reason = document.getElementById('custom-op-reason').value;

    if (isNaN(points) || !reason || points === 0) {
        alert("请输入有效的非零积分数值和原因。");
        return;
    }

    const isRewardMode = document.getElementById('mode-reward').classList.contains('active');
    
    if (!isRewardMode) {
        points = -Math.abs(points);
    } else {
        points = Math.abs(points);
    }

    updatePoints(selectedStudentId, points, reason, 'op');
    closeModal();
});


// --- 批量操作逻辑 (V17 修复) ---

/** 更新批量操作面板的信息 */
function updateBatchInfo() {
    const count = selectedStudentsForBatch.length;
    document.getElementById('batch-info').textContent = `已选择 ${count} 位学生`;
    document.getElementById('batch-controls').style.display = count > 0 ? 'flex' : 'none'; 
}

/** 渲染批量积分规则按钮 */
function renderBatchRuleButtons() {
    const rulesContainer = document.getElementById('batch-rules-container');
    rulesContainer.innerHTML = '';
    
    const isRewardMode = document.getElementById('batch-mode-reward').classList.contains('active');
    const currentRules = isRewardMode ? rules.reward : rules.penalty;
    const btnClass = isRewardMode ? 'reward' : 'penalty';

    currentRules.forEach(rule => {
        const btn = document.createElement('button');
        btn.className = `rule-btn ${btnClass}`; 
        const sign = rule.points > 0 ? '+' : '';
        btn.innerHTML = `<span class="rule-points">${sign}${Math.abs(rule.points)}</span> ${rule.name}`; 
        
        btn.addEventListener('click', () => {
             if (selectedStudentsForBatch.length === 0) {
                alert("请先选择学生进行批量操作！");
                return;
            }
            executeBatchOperation(rule.points, rule.name);
        });
        rulesContainer.appendChild(btn);
    });
}

/** 真正的批量操作执行函数，用于快速按钮和自定义按钮 */
function executeBatchOperation(points, reason) {
    if (selectedStudentsForBatch.length === 0) {
        alert("请先选择学生进行批量操作！");
        return;
    }
    
    // 修复：确保在执行操作时，每个学生都被正确加减分
    selectedStudentsForBatch.forEach(studentId => {
        updatePoints(studentId, points, `[批量] ${reason}`, 'op', false); // 暂时不保存
    });

    alert(`成功对 ${selectedStudentsForBatch.length} 位学生执行批量操作：${reason} (${points > 0 ? '+' : ''}${points}分)`);
    
    // 操作完成后统一保存一次
    saveData(); // V17: 保存数据
    
    // 清空选择状态
    selectedStudentsForBatch = [];
    document.querySelectorAll('.batch-selector').forEach(checkbox => {
        checkbox.checked = false;
    });
    document.querySelectorAll('.student-card.selected-for-batch').forEach(card => {
        card.classList.remove('selected-for-batch');
    });
    updateBatchInfo();
    renderStudentGrid(); // 刷新卡片
}

// V12: 全选/清空按钮的逻辑
document.getElementById('select-all-btn').addEventListener('click', () => {
    const allSelectors = document.querySelectorAll('.batch-selector');
    const allCards = document.querySelectorAll('.student-card');
    const students = getStudents();

    if (selectedStudentsForBatch.length === students.length && students.length > 0) {
        selectedStudentsForBatch = [];
        allSelectors.forEach(checkbox => checkbox.checked = false);
        allCards.forEach(card => card.classList.remove('selected-for-batch'));
    } else {
        selectedStudentsForBatch = students.map(s => s.id);
        allSelectors.forEach(checkbox => checkbox.checked = true);
        allCards.forEach(card => card.classList.add('selected-for-batch'));
    }
    updateBatchInfo();
});


// 批量操作模式切换 
document.getElementById('view-home').addEventListener('click', (e) => {
    if (e.target.id === 'batch-mode-reward') {
        document.getElementById('batch-mode-reward').classList.add('active');
        document.getElementById('batch-mode-penalty').classList.remove('active');
        renderBatchRuleButtons(); 
        document.getElementById('batch-points-value').value = ''; 
    }
    if (e.target.id === 'batch-mode-penalty') {
        document.getElementById('batch-mode-penalty').classList.add('active');
        document.getElementById('batch-mode-reward').classList.remove('active');
        renderBatchRuleButtons(); 
        document.getElementById('batch-points-value').value = ''; 
    }
});

// V12 修复: 自定义批量操作按钮的逻辑
document.getElementById('execute-batch-op').addEventListener('click', () => {
    let points = parseInt(document.getElementById('batch-points-value').value);
    const reason = document.getElementById('batch-op-reason').value;

    if (selectedStudentsForBatch.length === 0) {
        alert("请先选择学生进行批量操作！");
        return;
    }

    if (isNaN(points) || !reason || points === 0) {
        alert("请输入有效的非零积分数值和原因。");
        return;
    }
    
    const isRewardMode = document.getElementById('batch-mode-reward').classList.contains('active');
    
    if (!isRewardMode) {
        points = -Math.abs(points);
    } else {
        points = Math.abs(points);
    }
    
    executeBatchOperation(points, reason);
    
    document.getElementById('batch-points-value').value = '';
    document.getElementById('batch-op-reason').value = '';
});


// --- 积分更新核心逻辑 ---

/**
 * 更新学生积分和记录
 * @param {number} studentId - 学生ID
 * @param {number} points - 变化的积分值 (正数加分, 负数减分)
 * @param {string} reason - 原因
 * @param {('op'|'reward')} type - 操作类型: op=加减分, reward=兑换
 * @param {boolean} shouldSave - V17 新增：是否立即保存数据 (批量操作时为 false)
 */
function updatePoints(studentId, points, reason, type, shouldSave = true) {
    const student = findStudent(studentId);
    if (!student) return;

    student.totalPoints += points;

    if (type === 'op') {
        student.availablePoints += points;
    }

    // 记录日志 (V15: 记录到当前班级的日志中)
    getLogs().push({
        studentId: studentId,
        type: type,
        points: points,
        reason: reason,
        timestamp: Date.now()
    });
    
    // V17: 只有在非批量操作时才调用保存
    if (shouldSave) {
        saveData(); 
    }

    // 刷新视图
    renderStudentGrid(); 
    renderRanking();
    if (selectedStudentId === studentId && document.getElementById('points-modal').style.display === 'block') {
        document.getElementById('modal-total-points').textContent = student.totalPoints;
        document.getElementById('modal-available-points').textContent = student.availablePoints;
        renderModalLog(studentId);
    }
}


// --- 排行榜视图 ---

/** 渲染排行榜视图 */
function renderRanking() {
    const rankingContainer = document.getElementById('ranking-list');
    rankingContainer.innerHTML = '';
    
    // 按总积分降序排序
    const sortedStudents = [...getStudents()].sort((a, b) => b.totalPoints - a.totalPoints);

    sortedStudents.forEach((student, index) => {
        const rank = index + 1;
        const item = document.createElement('div');
        item.className = 'ranking-item';
        
        let rankClass = '';
        if (rank === 1) rankClass = 'rank-1';
        else if (rank === 2) rankClass = 'rank-2';
        else if (rank === 3) rankClass = 'rank-3';

        item.innerHTML = `
            <div class="ranking-rank ${rankClass}">#${rank}</div>
            <div class="ranking-info">${student.name}</div>
            <div class="ranking-points">${student.totalPoints} <i class="fas fa-gem"></i></div>
        `;
        rankingContainer.appendChild(item);
    });
}


// --- 奖励墙/兑换视图 ---

/** 渲染奖励品墙 - V13修改：显示价格 */
function renderRewardCards(size) {
    const rewardContainer = document.getElementById('reward-cards-container');
    rewardContainer.innerHTML = '';

    rewards.forEach(reward => {
        const card = document.createElement('div');
        card.className = 'reward-card';
        card.innerHTML = `
            <i class="${reward.icon}"></i>
            <div>${reward.name}</div>
            <div style="font-size: 1.1em; color: var(--color-danger); margin-top: 5px;">${reward.price}分</div>
        `;
        rewardContainer.appendChild(card);
    });
}

/** 更新奖励兑换处的下拉菜单 */
function updateAuctionSelects() {
    const studentSelect = document.getElementById('auction-student-select');
    const rewardSelect = document.getElementById('auction-reward-select');
    
    // 1. 填充学生下拉菜单 
    studentSelect.innerHTML = '<option value="">选择学生</option>';
    getStudents().forEach(s => {
        const option = document.createElement('option');
        option.value = s.id;
        option.textContent = `${s.name} (可用: ${s.availablePoints})`;
        studentSelect.appendChild(option);
    });

    // 2. 填充奖励品下拉菜单 
    rewardSelect.innerHTML = '<option value="">选择奖励品</option>';
    rewards.forEach(r => {
        const option = document.createElement('option');
        option.value = r.id;
        option.textContent = r.name; 
        option.setAttribute('data-price', r.price); 
        rewardSelect.appendChild(option);
    });
    
    document.getElementById('auction-price').value = '';
}

/** 执行奖励兑换 */
document.getElementById('execute-exchange').addEventListener('click', () => {
    const studentId = parseInt(document.getElementById('auction-student-select').value);
    const rewardId = parseInt(document.getElementById('auction-reward-select').value);
    const price = parseInt(document.getElementById('auction-price').value); 

    if (isNaN(studentId) || isNaN(rewardId) || isNaN(price) || price <= 0) {
        alert("请选择学生、奖励品，并输入有效的兑换价格（必须大于0）。");
        return;
    }

    const student = findStudent(studentId);
    const reward = rewards.find(r => r.id === rewardId);

    if (!student || !reward) return;

    if (student.availablePoints < price) {
        alert(`${student.name} 的可用积分不足！需要 ${price} 分，当前只有 ${student.availablePoints} 分。`);
        return;
    }
    
    // 兑换操作
    student.availablePoints -= price; 
    student.totalPoints -= price; 

    // 记录日志 (type='reward', points为负数)
    getLogs().push({
        studentId: studentId,
        type: 'reward',
        points: -price,
        reason: `兑换 ${reward.name} (价格: ${price}分)`,
        timestamp: Date.now()
    });

    alert(`${student.name} 成功兑换 ${reward.name}，扣除 ${price} 积分。`);
    
    // V17: 保存数据
    saveData(); 
    
    // 刷新视图
    renderStudentGrid(); 
    renderRanking();
    updateAuctionSelects();
    document.getElementById('auction-price').value = ''; 
});


// --- 随机点名视图 ---

/** 渲染当前点名学生 */
function renderCalledStudents(student = null) {
    const display = document.getElementById('calling-student-display');
    if (student) {
        display.innerHTML = `
            ${student.name}
            <div style="font-size: 0.5em; margin-top: 10px;">ID: ${student.id}</div>
        `;
        display.style.color = 'var(--color-success)';
        document.getElementById('start-call-btn').textContent = '重新点名';
    } else {
        display.innerHTML = `
            <i class="fas fa-question-circle"></i><br>
            点击开始点名
        `;
        display.style.color = 'var(--color-primary)';
        document.getElementById('start-call-btn').textContent = '随机点名';
    }
}

/** 随机点名逻辑 */
document.getElementById('start-call-btn').addEventListener('click', () => {
    if (isCalling) return;

    const students = getStudents();
    if (students.length === 0) {
        alert("当前班级没有学生！");
        return;
    }

    isCalling = true;
    const display = document.getElementById('calling-student-display');
    const button = document.getElementById('start-call-btn');
    button.textContent = '点名中...';
    button.disabled = true;

    let iterations = 0;
    const totalIterations = 20; 

    const interval = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * students.length);
        const student = students[randomIndex];
        display.innerHTML = `
            ${student.name}
            <div style="font-size: 0.5em; margin-top: 10px;">ID: ${student.id}</div>
        `;

        iterations++;
        if (iterations >= totalIterations) {
            clearInterval(interval);
            isCalling = false;
            button.disabled = false;
            renderCalledStudents(student);
        }
    }, 100);
});


// --- 积分记录视图 (日志相关函数略...) ---

// V17: 日志相关函数 (renderModalLog, populateLogFilters, renderFullLog) 保持不变，它们只读取数据，不需要调用 saveData()

/** 渲染模态框内的历史记录 */
function renderModalLog(studentId) {
    const logContainer = document.getElementById('modal-log-container');
    logContainer.innerHTML = '';
    
    const student = findStudent(studentId);
    if (!student) return;

    const studentLogs = getLogs()
        .filter(log => log.studentId === studentId)
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 10); // 最新记录在前，只显示10条

    if (studentLogs.length === 0) {
        logContainer.textContent = "该学生暂无积分记录。";
        return;
    }

    studentLogs.forEach(log => {
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        const pointsSign = log.points > 0 ? '+' : '';
        const logTypeClass = log.type === 'op' ? (log.points > 0 ? 'reward' : 'penalty') : 'exchange';
        
        entry.innerHTML = `
            <div>${new Date(log.timestamp).toLocaleString()}</div>
            <div style="flex: 1; margin: 0 10px;">${log.reason}</div>
            <div class="log-points ${logTypeClass}">${pointsSign}${log.points}</div>
        `;
        logContainer.appendChild(entry);
    });
}

/** 填充日志过滤器下拉菜单 */
function populateLogFilters() {
    const studentFilter = document.getElementById('log-filter-student');
    studentFilter.innerHTML = '<option value="all">所有学生</option>';
    
    getStudents().sort((a, b) => a.name.localeCompare(b.name, 'zh')).forEach(s => {
        const option = document.createElement('option');
        option.value = s.id;
        option.textContent = s.name;
        studentFilter.appendChild(option);
    });
}

/** 渲染完整日志视图 */
function renderFullLog() {
    const logContainer = document.getElementById('full-log-container');
    logContainer.innerHTML = '';

    const filterStudentId = document.getElementById('log-filter-student').value;
    const filterType = document.getElementById('log-filter-type').value;

    let filteredLogs = getLogs().sort((a, b) => b.timestamp - a.timestamp);

    // 1. 过滤学生
    if (filterStudentId !== 'all') {
        const id = parseInt(filterStudentId);
        filteredLogs = filteredLogs.filter(log => log.studentId === id);
    }

    // 2. 过滤类型
    if (filterType !== 'all') {
        filteredLogs = filteredLogs.filter(log => {
            if (filterType === 'op') return log.type === 'op';
            if (filterType === 'reward') return log.type === 'reward';
            return true;
        });
    }

    if (filteredLogs.length === 0) {
        logContainer.textContent = "没有符合条件的积分记录。";
        return;
    }

    filteredLogs.forEach(log => {
        const student = findStudent(log.studentId);
        if (!student) return; 

        const entry = document.createElement('div');
        entry.className = 'log-entry';
        
        const pointsSign = log.points > 0 ? '+' : '';
        const logTypeClass = log.type === 'op' ? (log.points > 0 ? 'reward' : 'penalty') : 'exchange';

        entry.innerHTML = `
            <div style="width: 150px;">${new Date(log.timestamp).toLocaleString()}</div>
            <div style="width: 100px; font-weight: bold;">${student.name}</div>
            <div style="flex: 1; margin: 0 15px;">${log.reason}</div>
            <div class="log-points ${logTypeClass}">${pointsSign}${log.points}</div>
        `;
        logContainer.appendChild(entry);
    });
}

// 日志筛选事件绑定
document.getElementById('log-filter-student').addEventListener('change', renderFullLog);
document.getElementById('log-filter-type').addEventListener('change', renderFullLog);


// --- V13: 奖励设置视图逻辑 ---

/** 渲染奖励设置视图 (#view-settings) */
function renderRewardSettings() {
    renderIconPicker();
    renderCurrentRewardsList();
}

/** 渲染图标选择器网格 */
function renderIconPicker() {
    const pickerArea = document.getElementById('icon-picker-area');
    pickerArea.innerHTML = '';
    
    availableIcons.forEach(iconClass => {
        const option = document.createElement('div');
        option.className = 'icon-option';
        option.setAttribute('data-icon', iconClass);
        option.innerHTML = `<i class="${iconClass}"></i>`;
        
        option.addEventListener('click', () => {
            document.querySelectorAll('.icon-option').forEach(opt => opt.classList.remove('selected-icon'));
            
            option.classList.add('selected-icon');
            currentSelectedIcon = iconClass;
            document.getElementById('selected-icon-display').innerHTML = `<i class="${currentSelectedIcon}"></i>`;
            
            pickerArea.style.display = 'none';
        });
        
        pickerArea.appendChild(option);
    });
}

/** 渲染当前奖励列表 (可删除) */
function renderCurrentRewardsList() {
    const listContainer = document.getElementById('current-rewards-list');
    listContainer.innerHTML = '';
    
    rewards.forEach(reward => {
        const item = document.createElement('div');
        item.className = 'current-reward-item';
        item.innerHTML = `
            <span class="reward-icon"><i class="${reward.icon}"></i></span>
            <span>${reward.name}</span>
            <span style="margin-left: 5px; font-weight: bold; color: var(--color-danger);">${reward.price ? `(${reward.price}分)` : ''}</span>
            <button class="delete-reward-btn" data-id="${reward.id}"><i class="fas fa-trash-alt"></i></button>
        `;
        listContainer.appendChild(item);
    });
}

/** 添加新奖励品的逻辑 */
function addNewReward() {
    const nameInput = document.getElementById('new-reward-name');
    const priceInput = document.getElementById('new-reward-price');
    
    const name = nameInput.value.trim();
    const price = parseInt(priceInput.value);
    const icon = currentSelectedIcon;
    
    if (!name || isNaN(price) || price <= 0 || icon === 'fas fa-question-circle') {
        alert("请填写奖励品名称、有效的积分价格（大于0），并选择一个图标。");
        return;
    }
    
    const newId = rewards.length > 0 ? Math.max(...rewards.map(r => r.id)) + 1 : 1;
    
    const newReward = {
        id: newId,
        name: name,
        icon: icon,
        price: price 
    };
    
    rewards.push(newReward);
    
    // 清空表单
    nameInput.value = '';
    priceInput.value = '';
    currentSelectedIcon = 'fas fa-question-circle';
    document.getElementById('selected-icon-display').innerHTML = `<i class="${currentSelectedIcon}"></i>`;
    
    // 刷新奖励视图和设置视图
    renderRewardSettings();
    renderRewardCards('large');
    updateAuctionSelects();
    alert(`成功添加新奖励: ${name} (价格: ${price}分)`);
    saveData(); // V17: 保存数据
}

/** 删除奖励品的逻辑 */
function deleteReward(rewardId) {
    rewards = rewards.filter(r => r.id !== rewardId);
    
    // 刷新视图
    renderRewardSettings();
    renderRewardCards('large');
    updateAuctionSelects();
    alert("奖励品已删除。");
    saveData(); // V17: 保存数据
}

// V13 事件监听器
document.getElementById('toggle-icon-picker-btn').addEventListener('click', () => {
    const pickerArea = document.getElementById('icon-picker-area');
    pickerArea.style.display = pickerArea.style.display === 'grid' ? 'none' : 'grid';
});

document.getElementById('add-new-reward-btn').addEventListener('click', addNewReward);

document.getElementById('view-settings').addEventListener('click', (e) => {
    if (e.target.closest('.delete-reward-btn')) {
        const button = e.target.closest('.delete-reward-btn');
        const rewardId = parseInt(button.getAttribute('data-id'));
        const rewardName = rewards.find(r => r.id === rewardId).name;
        
        if (confirm(`确定要删除奖励品 "${rewardName}" 吗？`)) {
            deleteReward(rewardId);
        }
    }
});

// --- V16: 规则自定义设置逻辑 ---

/** 渲染规则设置视图 (#view-settings) */
function renderRuleSettings() {
    const rewardListContainer = document.getElementById('current-reward-rules-list');
    const penaltyListContainer = document.getElementById('current-penalty-rules-list');
    
    rewardListContainer.innerHTML = '';
    penaltyListContainer.innerHTML = '';
    
    // 渲染奖励规则
    rules.reward.forEach((rule, index) => {
        rewardListContainer.appendChild(createRuleItem(rule, 'reward', index));
    });

    // 渲染惩罚规则
    rules.penalty.forEach((rule, index) => {
        penaltyListContainer.appendChild(createRuleItem(rule, 'penalty', index));
    });
}

/** 创建单个规则项的 DOM 元素 */
function createRuleItem(rule, type, index) {
    const item = document.createElement('div');
    item.className = `current-rule-item rule-item-${type}`;
    item.innerHTML = `
        <span class="rule-points-display">${type === 'reward' ? '+' : ''}${Math.abs(rule.points)}</span>
        <span>${rule.name}</span>
        <button class="delete-rule-btn" data-type="${type}" data-index="${index}"><i class="fas fa-trash-alt"></i></button>
    `;
    return item;
}

/** 添加新规则的逻辑 */
function addNewRule() {
    const type = document.getElementById('new-rule-type').value;
    const name = document.getElementById('new-rule-name').value.trim();
    let points = parseInt(document.getElementById('new-rule-points').value);
    
    if (!name || isNaN(points) || points <= 0) {
        alert("请输入有效的规则名称和正数分值。");
        return;
    }
    
    if (type === 'penalty') {
        points = -points;
    }
    
    if (type === 'reward') {
        rules.reward.push({ name: name, points: points });
    } else {
        rules.penalty.push({ name: name, points: points });
    }
    
    // 清空表单
    document.getElementById('new-rule-name').value = '';
    document.getElementById('new-rule-points').value = '';
    
    // 刷新规则设置和操作按钮
    renderRuleSettings();
    renderRuleButtons(type); 
    renderBatchRuleButtons();
    
    alert(`成功添加新规则: ${name} (${type === 'reward' ? '+' : ''}${Math.abs(points)}分)`);
    saveData(); // V17: 保存数据
}

/** 删除规则的逻辑 */
function deleteRule(type, index) {
    const ruleList = type === 'reward' ? rules.reward : rules.penalty;
    const ruleName = ruleList[index].name;

    if (confirm(`确定要删除规则 "${ruleName}" 吗？`)) {
        ruleList.splice(index, 1); 

        // 刷新规则设置和操作按钮
        renderRuleSettings();
        const currentMode = document.getElementById('mode-reward').classList.contains('active') ? 'reward' : 'penalty';
        renderRuleButtons(currentMode); 
        renderBatchRuleButtons(); 

        alert(`规则 "${ruleName}" 已删除。`);
        saveData(); // V17: 保存数据
    }
}

// V16 事件绑定: 规则添加
document.getElementById('add-new-rule-btn').addEventListener('click', addNewRule);

// V16 事件绑定: 规则删除 (事件代理)
document.getElementById('view-settings').addEventListener('click', (e) => {
    if (e.target.closest('.delete-rule-btn')) {
        const button = e.target.closest('.delete-rule-btn');
        const type = button.getAttribute('data-type');
        const index = parseInt(button.getAttribute('data-index'));
        
        deleteRule(type, index);
    }
});


// --- V14: 学生名单管理逻辑 ---

/** 渲染学生名单管理列表 (#view-settings) */
function renderStudentManagement() {
    const listContainer = document.getElementById('current-student-list');
    listContainer.innerHTML = '';
    
    const students = getStudents();
    students.sort((a, b) => a.id - b.id);

    students.forEach(student => {
        const item = document.createElement('div');
        item.className = 'current-student-item';
        item.setAttribute('data-id', student.id);
        
        item.innerHTML = `
            <div class="student-info-section">
                <span style="font-weight: bold; color: var(--color-danger);">ID: ${student.id}</span>
                <input type="text" value="${student.name}" data-original-name="${student.name}" data-id="${student.id}" class="student-name-input">
                <span style="font-size: 0.9em;">(总积分: ${student.totalPoints})</span>
            </div>
            <div class="student-actions">
                <button class="action-btn primary-btn save-student-btn" data-id="${student.id}" style="display: none;">保存</button>
                <button class="action-btn danger-btn delete-student-btn" data-id="${student.id}"><i class="fas fa-trash-alt"></i> 删除</button>
            </div>
        `;
        listContainer.appendChild(item);
    });
    
    bindStudentEditEvents();
}

/** 绑定学生编辑和删除事件 */
function bindStudentEditEvents() {
    const listContainer = document.getElementById('current-student-list');

    // 1. 监听输入变化和保存
    listContainer.querySelectorAll('.student-name-input').forEach(input => {
        const saveBtn = input.closest('.current-student-item').querySelector('.save-student-btn');
        
        input.addEventListener('input', () => {
            if (input.value.trim() !== input.getAttribute('data-original-name')) {
                saveBtn.style.display = 'inline-block';
            } else {
                saveBtn.style.display = 'none';
            }
        });
        
        // 绑定保存按钮
        saveBtn.addEventListener('click', (e) => {
            const studentId = parseInt(e.target.closest('button').getAttribute('data-id'));
            const newName = input.value.trim();
            if (!newName) {
                alert("学生姓名不能为空！");
                return;
            }
            
            editStudentName(studentId, newName);
            saveBtn.style.display = 'none';
            input.setAttribute('data-original-name', newName); // 更新原始值
        });
    });

    // 2. 监听删除按钮
    listContainer.querySelectorAll('.delete-student-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const studentId = parseInt(e.target.closest('button').getAttribute('data-id'));
            const student = findStudent(studentId);
            if (confirm(`确定要删除学生 ${student.name} 吗？他的所有积分和记录都将丢失！`)) {
                deleteStudent(studentId);
            }
        });
    });
}

/** 执行编辑学生姓名 */
function editStudentName(studentId, newName) {
    const student = findStudent(studentId);
    if (student) {
        student.name = newName;
        alert(`学生 ID:${studentId} 姓名已更新为 ${newName}。`);
        // 刷新所有依赖视图
        renderStudentGrid(); 
        renderStudentManagement(); 
        updateAuctionSelects(); 
        renderRanking();
        populateLogFilters();
        saveData(); // V17: 保存数据
    }
}

/** 执行删除学生 */
function deleteStudent(studentId) {
    const students = getStudents();
    const logs = getLogs();
    
    getActiveClass().students = students.filter(s => s.id !== studentId);
    getActiveClass().logs = logs.filter(l => l.studentId !== studentId);

    alert(`学生 ID:${studentId} 已被永久删除。`);
    
    // 刷新所有依赖学生列表的视图
    renderStudentGrid(); 
    renderStudentManagement(); 
    renderRanking();
    updateAuctionSelects();
    populateLogFilters(); 
    saveData(); // V17: 保存数据
}

/** 执行添加新学生 */
function addNewStudent() {
    const nameInput = document.getElementById('new-student-name');
    const name = nameInput.value.trim();
    
    if (!name) {
        alert("请输入学生姓名。");
        return;
    }
    
    const students = getStudents();
    const newId = students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1;
    
    const newStudent = {
        id: newId,
        name: name,
        photo: "https://i.ibb.co/nL4vL2s/student-default.jpg", 
        totalPoints: 0,
        availablePoints: 0,
        color: `color-${(newId % 8) + 1}`, 
        log: []
    };
    
    getActiveClass().students.push(newStudent);
    
    // 清空输入
    nameInput.value = '';
    
    // 刷新所有依赖学生列表的视图
    renderStudentGrid(); 
    renderStudentManagement(); 
    updateAuctionSelects();
    populateLogFilters();
    
    alert(`成功添加新学生: ${name} (ID: ${newId})`);
    saveData(); // V17: 保存数据
}

// V14事件绑定: 手动添加新学生
document.getElementById('add-student-btn').addEventListener('click', addNewStudent);

// V15 事件绑定: 班级管理
document.getElementById('add-class-btn').addEventListener('click', addNewClass);


document.addEventListener('DOMContentLoaded', init);