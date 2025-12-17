const list = document.getElementById('list')
const BtnSearch = document.getElementById('ButtonSearch')
const SearchText = document.getElementById('searchText')
const TagsList = document.getElementById('TagsList')
const overlay = document.getElementById('overlay')
const ModalTitle = document.getElementById('ModalTitle')
const ModalSelect = document.getElementById('ModalSelect')
const ModalButtonSave = document.getElementById('ModalButtonSave')
const ModalButtonDelete = document.getElementById('ModalButtonDelete')
const modalTitle = document.getElementById('modalTitle')
const newNoteButton = document.getElementById('newNoteButton')
const btnModalClose = document.getElementById('btnModalClose')

let active_tag = 1
let currentEditingId = null

const tags = [
    { id: 1, title: 'Все' },
    { id: 2, title: 'Идеи' },
    { id: 3, title: 'Личное' },
    { id: 4, title: 'Работа' },
    { id: 5, title: 'Список покупок' }
]

function html_tags() {
    TagsList.innerHTML = ''
    for (let tag of tags) {
        const tagElement = document.createElement('div')
        tagElement.classList.add('tegs_li')
        if (tag.id === 1) {
            tagElement.classList.add('active')
        }
        tagElement.textContent = tag.title
        tagElement.dataset.tag = tag.id
        TagsList.appendChild(tagElement)
    }
}

async function loadNotes() {
    try {
        const res = await fetch('http://127.0.0.1:3000/notes')
        return await res.json()
    } catch (error) {
        console.error('Ошибка загрузки:', error)
        return []
    }
}

async function func_create_note(note_title, note_tag) {
    const newNote = {
        title: note_title,
        tag: note_tag
    }
    
    try {
        const response = await fetch('http://127.0.0.1:3000/notes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newNote)
        })
        
        if (response.ok) {
            await render()
            return true
        }
    } catch (error) {
        console.error('Ошибка создания:', error)
    }
    return false
}

async function updateNote(id, title, tag) {
    try {
        const response = await fetch('http://127.0.0.1:3000/notes', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, title, tag })
        })
        
        if (response.ok) {
            await render()
            return true
        }
    } catch (error) {
        console.error('Ошибка обновления:', error)
    }
    return false
}

async function deleteNote(id) {
    try {
        const response = await fetch('http://127.0.0.1:3000/notes', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        })
        
        if (response.ok) {
            await render()
            return true
        }
    } catch (error) {
        console.error('Ошибка удаления:', error)
    }
    return false
}

function create_note(note) {
    const element = document.createElement('div')
    element.classList.add('zadachi__item')
    element.dataset.id = note.id

    const topDiv = document.createElement('div')
    topDiv.classList.add('zadachi__item-top')
    
    const titleSpan = document.createElement('span')
    titleSpan.innerText = note.title

    const tagSpan = document.createElement('span')
    const foundTag = tags.find(obj => obj.id === note.tag)
    tagSpan.innerText = foundTag ? foundTag.title : '—'

    topDiv.appendChild(titleSpan)
    topDiv.appendChild(tagSpan)

    const downDiv = document.createElement('div')
    downDiv.classList.add('zadachi__item-down')
    const dateSpan = document.createElement('span')
    dateSpan.innerText = note.updateAt
    downDiv.appendChild(dateSpan)

    element.appendChild(topDiv)
    element.appendChild(downDiv)
    
    element.addEventListener('click', function() {
        openEditModal(note)
    })
    
    return element
}

async function get_notes(search_value) {
    const notes = await loadNotes()
    return notes.filter(function(i) {
        return i.title.toLowerCase().includes(search_value.toLowerCase())
    })
}

async function render() {
    list.innerHTML = ''
    
    let filtered = await get_notes(SearchText.value)

    if (active_tag !== 1) {
        filtered = filtered.filter(i => i.tag === active_tag)
    }
    
    if(filtered.length === 0) {
        const emptyState = document.createElement('div')
        emptyState.className = 'empty-state'
        emptyState.textContent = 'Заметок не найдено'
        list.appendChild(emptyState)
        return
    }
    
    for (let note of filtered) {
        const element = create_note(note)
        list.appendChild(element)
    }
}

function openEditModal(note) {
    currentEditingId = note.id
    modalTitle.textContent = 'Редактировать заметку'
    ModalTitle.value = note.title
    ModalSelect.value = note.tag.toString()
    ModalButtonDelete.style.display = 'block'
    overlay.classList.add('overlayOpened')
}

function openNewModal() {
    currentEditingId = null
    modalTitle.textContent = 'Новая заметка'
    ModalTitle.value = ''
    ModalSelect.value = '2'
    ModalButtonDelete.style.display = 'none'
    overlay.classList.add('overlayOpened')
}

function closeModal() {
    overlay.classList.remove('overlayOpened')
    currentEditingId = null
}

async function handleSave() {
    const title = ModalTitle.value.trim()
    if (!title) {
        alert('Заголовок не может быть пустым!')
        return
    }
    
    const tag = Number(ModalSelect.value)
    
    if (currentEditingId) {
        await updateNote(currentEditingId, title, tag)
    } else {
        await func_create_note(title, tag)
    }
    
    closeModal()
}

async function handleDelete() {
    if (!currentEditingId) return
    
    if (confirm('Вы уверены, что хотите удалить эту заметку?')) {
        await deleteNote(currentEditingId)
        closeModal()
    }
}

async function init() {
    html_tags()
    
    await render()
    
    BtnSearch.addEventListener('click', render)
    
    newNoteButton.addEventListener('click', openNewModal)
    
    btnModalClose.addEventListener('click', closeModal)
    
    ModalButtonSave.addEventListener('click', handleSave)
    
    ModalButtonDelete.addEventListener('click', handleDelete)

    SearchText.addEventListener('keydown', function(k) {
        if (k.key === 'Enter') {
            render()
        }
    })

    document.addEventListener('keydown', function(k) {
        if (k.key === 'Escape') {
            closeModal()
        }
    })

    document.addEventListener('click', function(e) {
        const clicked_element = e.target
        if (clicked_element.classList.contains('tegs_li')) {
            document.querySelectorAll('.tegs_li').forEach(el => el.classList.remove('active'))
            clicked_element.classList.add('active')
            
            const tagTitle = clicked_element.innerText
            const tag = tags.find(t => t.title === tagTitle)
            if (tag) {
                active_tag = tag.id
                render()
            }
        }
    })
}

init()