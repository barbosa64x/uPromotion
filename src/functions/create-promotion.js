const previewcontent = document.getElementById('previewcontent-main')

export function renderPromotions(promotions) {
    previewcontent.innerHTML = ''

    let currentPage = document.createElement('div')
    currentPage.classList.add('sheet-preview')
    previewcontent.appendChild(currentPage)

    let itemsInPage = 0

    promotions.forEach(promotion => {
        if (itemsInPage >= 2) {
            currentPage = document.createElement('div')
            currentPage.classList.add('sheet-preview')
            previewcontent.appendChild(currentPage)
            itemsInPage = 0
        }

        currentPage.appendChild(createPromotionElement(promotion))
        itemsInPage++
    })

    // If there are no promotions, we already appended one empty page above.
}

export function createPromotionElement(promotion) {
    const { id, title: _title, dateRange: _date, description: _description, price: _price, unit: _unit } = promotion

    const content = document.createElement('div')
    content.classList.add('sheet-content')
    content.dataset.id = String(id)

    const actions = document.createElement('div')
    actions.classList.add('actions')

    const duplicateButton = document.createElement('button')
    duplicateButton.type = 'button'
    duplicateButton.setAttribute('data-action', 'duplicate')
    duplicateButton.setAttribute('aria-label', 'Duplicar promoção')
    duplicateButton.textContent = '⎘'
    actions.appendChild(duplicateButton)

    const deleteButton = document.createElement('button')
    deleteButton.type = 'button'
    deleteButton.setAttribute('data-action', 'delete')
    deleteButton.setAttribute('aria-label', 'Remover promoção')
    deleteButton.textContent = '✕'
    actions.appendChild(deleteButton)

    content.appendChild(actions)

    const title = document.createElement('h1')
    title.innerText = _title
    title.classList.add('editable')
    content.appendChild(title)

    const date = document.createElement('span')
    date.innerText = _date
    date.classList.add('editable')
    content.appendChild(date)

    const description = document.createElement('h2')
    description.innerText = _description
    description.classList.add('editable')
    content.appendChild(description)

    const divPrice = document.createElement('div')
    divPrice.classList.add('price')
    content.appendChild(divPrice)

    const price = document.createElement('h3')
    price.innerText = _price
    price.classList.add('editable')
    divPrice.appendChild(price)

    const divUnit = document.createElement('div')
    divUnit.classList.add('unit')
    divPrice.appendChild(divUnit)

    const unit = document.createElement('p')
    unit.innerText = _unit
    unit.classList.add('editable')
    divUnit.appendChild(unit)

    return content
}