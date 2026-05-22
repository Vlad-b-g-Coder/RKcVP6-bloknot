const STORAGE_KEY = 'db-local-storage';

const { createApp, ref, computed, nextTick } = Vue;

createApp({
  setup() {
    const prioChips = [
      { value: 'green',  label: 'Обычное', cls: 'pc-green', dotColor: 'var(--green-sin)' },
      { value: 'yellow', label: 'Важное',  cls: 'pc-yel',   dotColor: 'var(--yel-sin)'   },
      { value: 'red',    label: 'Срочное', cls: 'pc-red',   dotColor: 'var(--red-sin)'   },
    ];

    const filters = [
      { value: 'all',    label: 'Все'          },
      { value: 'active', label: 'Активные'     },
      { value: 'done',   label: 'Выполненные'  },
      { value: 'red',    label: 'Срочные'      },
      { value: 'yellow', label: 'Важные'       },
      { value: 'green',  label: 'Обычные'      },
    ];

    const tagCls  = { red: 'sb-red', yellow: 'sb-yel', green: 'sb-green' };
    const tagName = { red: 'Срочно', yellow: 'Важно',  green: 'Обычное'  };
    const borderCls = { red: 'bl-red', yellow: 'bl-yel', green: 'bl-green' };

    function fmtTime(d) {
      return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
    }
    function fmtDate(d) {
      const m = ['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];
      return d.getDate() + ' ' + m[d.getMonth()] + ' ' + d.getFullYear();
    }

    function loadTasks() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw);
      } catch {}
      return [
        { id: 1, text: 'Написать список дел на неделю', priority: 'red',    done: false, editing: false, time: fmtTime(new Date()), num: 'N-0001' },
        { id: 2, text: 'Разобрать старые записи',       priority: 'yellow', done: false, editing: false, time: fmtTime(new Date()), num: 'N-0002' },
        { id: 3, text: 'Выпить чай и отдохнуть',        priority: 'green',  done: true,  editing: false, time: fmtTime(new Date()), num: 'N-0003' },
      ];
    }

    const tasks    = ref(loadTasks());
    const newText  = ref('');
    const curPrio  = ref('green');
    const curFilter = ref('all');
    const searchQ  = ref('');
    let   nId      = Math.max(...tasks.value.map(t => t.id), 0) + 1;

    const todayStr = fmtDate(new Date());

    const doneCount = computed(() => tasks.value.filter(t => t.done).length);

    const filteredTasks = computed(() => {
      let list = tasks.value.filter(t => {
        if (curFilter.value === 'active') return !t.done;
        if (curFilter.value === 'done')   return  t.done;
        if (['red','yellow','green'].includes(curFilter.value)) return t.priority === curFilter.value;
        return true;
      });
      if (searchQ.value) {
        const q = searchQ.value.toLowerCase();
        list = list.filter(t => t.text.toLowerCase().includes(q) || t.num.toLowerCase().includes(q));
      }
      return list;
    });

    function save() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks.value)); } catch {}
    }

    function addTask() {
      const txt = newText.value.trim();
      if (!txt) return;
      const num = 'Номер:' + String(nId).padStart(4, '0');
      tasks.value.unshift({ id: nId, text: txt, priority: curPrio.value, done: false, editing: false, time: fmtTime(new Date()), num });
      nId++;
      newText.value = '';
      save();
    }

    function toggle(id) {
      const t = tasks.value.find(t => t.id === id);
      if (t) { t.done = !t.done; save(); }
    }

    function delTask(id) {
      if (!confirm('Удалить эту заметку?')) return;
      tasks.value = tasks.value.filter(t => t.id !== id);
      save();
    }

    function startEdit(task) {
      task.editing = true;
      nextTick(() => {
        const el = document.querySelector(`[data-id="${task.id}"] .task-text`);
        if (el) { el.focus(); const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
      });
    }

    function saveEdit(task, event) {
      task.text = event.target.innerText.trim() || task.text;
      task.editing = false;
      event.target.innerText = task.text;
      save();
    }

    function clearDone() {
      if (!tasks.value.some(t => t.done)) return;
      if (!confirm('Удалить все выполненные заметки?')) return;
      tasks.value = tasks.value.filter(t => !t.done);
      save();
    }

    return {
      prioChips, filters, tagCls, tagName, borderCls,
      tasks, newText, curPrio, curFilter, searchQ,
      todayStr, doneCount, filteredTasks,
      addTask, toggle, delTask, startEdit, saveEdit, clearDone,
    };
  }
}).mount('#app');
