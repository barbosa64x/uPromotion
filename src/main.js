import { renderPromotions } from "./functions/create-promotion"

window.addEventListener('load', () => {
    const form = document.getElementById('form-create')
    const title = document.getElementById('title')
    const dateBeggin = document.getElementById('date-beggin')
    const dateEnd = document.getElementById('date-end')
    const description = document.getElementById('name')
    const price = document.getElementById('price')
    const unit = document.getElementById('unit')

    const printButton = document.getElementById('btn-print')
    const preview = document.getElementById('previewcontent-main')

    let promotions = loadPromotions()
    renderPromotions(promotions)

    printButton.addEventListener('click', () => {
        window.print()
    })

    dateBeggin.addEventListener('input', () => maskDate(dateBeggin))
    dateEnd.addEventListener('input', () => maskDate(dateEnd))
    setupPriceMask(price)

    form.addEventListener('submit', (event) => {
        event.preventDefault()

        if (!validateForm()) {
            alert('Todos campos de texto devem estar preenchido.')
            return
        }

        const promotion = createPromotionFromForm()
        promotions.push(promotion)
        savePromotions(promotions)
        renderPromotions(promotions)

        description.value = ''
        price.value = ''
        unit.value = ''
    })

    preview.addEventListener('click', (event) => {
        const target = event.target
        if (!(target instanceof Element)) return
        const action = target.getAttribute('data-action')
        if (!action) return

        const content = target.closest('.sheet-content')
        if (!content) return
        const id = content.dataset.id
        if (!id) return

        const index = promotions.findIndex(p => String(p.id) === String(id))
        if (index === -1) return

        if (action === 'delete') {
            promotions.splice(index, 1)
        } else if (action === 'duplicate') {
            const original = promotions[index]
            const copy = { ...original, id: generateId() }
            promotions.splice(index + 1, 0, copy)
        }

        savePromotions(promotions)
        renderPromotions(promotions)
    })

    preview.addEventListener('dblclick', (event) => {
        const target = event.target
        if (!(target instanceof Element)) return
        if (!target.classList.contains('editable')) return

        target.setAttribute('contenteditable', 'true')
        target.focus()

        const onKeydown = (e) => {
            if (e.key === 'Enter') {
                e.preventDefault()
                target.blur()
            }
        }
        const onBlur = () => {
            target.removeEventListener('keydown', onKeydown)
            target.removeEventListener('blur', onBlur)
            target.removeAttribute('contenteditable')
            persistEdit(target)
        }

        target.addEventListener('keydown', onKeydown)
        target.addEventListener('blur', onBlur)
    })

    function validateForm() {
        return (
            title.value.trim() &&
            dateBeggin.value.trim() &&
            dateEnd.value.trim() &&
            description.value.trim() &&
            price.value.trim() &&
            unit.value.trim()
        )
    }

    function createPromotionFromForm() {
        const dateRange = `OFERTAS VÁLIDAS ${dateBeggin.value} A ${dateEnd.value}`
        return {
            id: generateId(),
            title: title.value.toUpperCase(),
            dateRange,
            description: description.value.toUpperCase(),
            price: normalizeBRL(price.value),
            unit: unit.value.toUpperCase(),
        }
    }

    function persistEdit(element) {
        const content = element.closest('.sheet-content')
        if (!content) return
        const id = content.dataset.id
        const promotion = promotions.find(p => String(p.id) === String(id))
        if (!promotion) return

        const tag = element.tagName.toLowerCase()
        if (tag === 'h1') {
            promotion.title = element.textContent || ''
        } else if (tag === 'span') {
            promotion.dateRange = element.textContent || ''
        } else if (tag === 'h2') {
            promotion.description = element.textContent || ''
        } else if (tag === 'h3') {
            promotion.price = normalizeBRL(element.textContent || '')
            element.textContent = promotion.price
        } else if (tag === 'p' && element.parentElement && element.parentElement.classList.contains('unit')) {
            promotion.unit = element.textContent || ''
        }

        savePromotions(promotions)
    }
})

function loadPromotions() {
    try {
        const raw = localStorage.getItem('promotions')
        return raw ? JSON.parse(raw) : []
    } catch (e) {
        return []
    }
}

function savePromotions(promotions) {
    localStorage.setItem('promotions', JSON.stringify(promotions))
}

function generateId() {
    return `${Date.now()}-${Math.floor(Math.random() * 1e6)}`
}

function maskDate(input) {
    let value = input.value
    value = value.replace(/[^0-9]/g, '')

    if (value.length > 2 && value.length <= 4) {
        value = value.slice(0, 2) + '/' + value.slice(2)
    } else if (value.length > 4) {
        value = value.slice(0, 2) + '/' + value.slice(2, 4) + '/' + value.slice(4, 8)
    }

    input.value = value
}

function setupPriceMask(input) {
    input.addEventListener('input', () => {
        input.value = formatBRL(input.value)
    })
    input.addEventListener('focus', () => {
        if (!input.value) input.value = 'R$ 0,00'
    })
}

function normalizeBRL(value) {
    const digits = String(value).replace(/\D/g, '')
    if (!digits) return 'R$ 0,00'
    const number = parseInt(digits, 10)
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(number / 100)
}

function formatBRL(value) {
    const digits = String(value).replace(/\D/g, '')
    const number = digits ? parseInt(digits, 10) : 0
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(number / 100)
}