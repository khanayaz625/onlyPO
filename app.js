

// Logic for Standard GST Grid Purchase Order Template
document.addEventListener('DOMContentLoaded', () => {
    // Initial line item matching user reference image
    let lineItems = [
        { id: 1, pkgs: '', description: '3049 Mini Deepak Frills', hsn: '4817', quantity: 1000, rate: 10.50 }
    ];

    // Element references
    const itemsTableBody = document.getElementById('itemsTableBody');
    const previewItemsBody = document.getElementById('previewItemsBody');
    const btnAddRow = document.getElementById('btnAddRow');
    const btnAddHeading = document.getElementById('btnAddHeading');
    const btnGenRef = document.getElementById('btnGenRef');
    const btnLoadFragrancePo = document.getElementById('btnLoadFragrancePo');
    const btnSampleData = document.getElementById('btnSampleData');
    const btnReset = document.getElementById('btnReset');
    const btnDownloadPdf = document.getElementById('btnDownloadPdf');
    const btnPrint = document.getElementById('btnPrint');
    const btnPreviewAddRow = document.getElementById('btnPreviewAddRow');
    const btnPreviewAddHeading = document.getElementById('btnPreviewAddHeading');

    let amountWordsManuallyEdited = false;

    // Field mapping from input IDs to live preview IDs
    const fieldMap = {
        refNo: 'previewRefNo',
        poDate: 'previewPoDate',
        buyerOrderNo: 'previewBuyerOrderNo',
        buyerOrderDate: 'previewBuyerOrderDate',
        poSubject: 'previewPoSubject',
        supplierName: 'previewSupplierName',
        supplierAddress: 'previewSupplierAddress',
        supplierGstin: 'previewSupplierGstin',
        supplierMobile: 'previewSupplierMobile',
        companyName: 'previewCompanyName',
        companyAddress: 'previewCompanyAddressShort',
        companyGstin: 'previewCompanyGstin',
        companyEmail: 'previewCompanyEmail',
        amountWords: 'previewAmountWords',
        paymentTerms: 'previewPaymentTerms',
        otherRef: 'previewOtherRef',
        signatoryName: 'previewSignatoryName',
        signatoryTitle: 'previewSignatoryTitle'
    };

    function init() {
        if (!document.getElementById('poDate').value) {
            document.getElementById('poDate').value = new Date().toISOString().split('T')[0];
        }
        bindFormInputs();
        bindPreviewEdits();
        bindMediaClickToUpload();
        loadFragrancePoData();
    }

    function generateRefNumber() {
        const year = '26-27';
        const num = String(Math.floor(1 + Math.random() * 99)).padStart(3, '0');
        document.getElementById('refNo').value = `PO/ME/${year}/${num}`;
        updatePreview();
    }

    function parseFlexibleDate(text) {
        const trimmed = (text || '').trim();
        if (!trimmed || trimmed === '-') return '';
        if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

        const months = {
            jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
            jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12'
        };
        // Match DD-MMM-YYYY or DD MMM YYYY
        const m1 = trimmed.match(/^(\d{1,2})[-\s/]([a-zA-Z]{3,9})[-\s/](\d{4})$/);
        if (m1) {
            const mon = months[m1[2].slice(0, 3).toLowerCase()];
            if (mon) {
                return `${m1[3]}-${mon}-${m1[1].padStart(2, '0')}`;
            }
        }
        // Match DD/MM/YYYY or DD-MM-YYYY
        const m2 = trimmed.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/);
        if (m2) {
            return `${m2[3]}-${m2[2].padStart(2, '0')}-${m2[1].padStart(2, '0')}`;
        }
        return null;
    }

    function bindFormInputs() {
        const inputs = document.querySelectorAll('#poForm input, #poForm textarea');
        inputs.forEach(input => {
            const handler = () => {
                if (input.id === 'amountWords') {
                    amountWordsManuallyEdited = input.value.trim().length > 0;
                }
                updatePreview();
            };
            input.addEventListener('input', handler);
            input.addEventListener('change', handler);
        });
    }

    function bindPreviewEdits() {
        const previewElems = document.querySelectorAll('.editable-preview[data-input-id]');
        previewElems.forEach(elem => {
            const inputId = elem.dataset.inputId;
            if (!inputId) return;

            elem.addEventListener('focus', () => {
                if (elem.textContent.trim() === '-') {
                    elem.textContent = '';
                }
            });

            elem.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && elem.dataset.multiline !== 'true') {
                    e.preventDefault();
                    elem.blur();
                }
            });

            elem.addEventListener('input', () => {
                const input = document.getElementById(inputId);
                if (!input) return;

                const rawText = elem.dataset.multiline === 'true'
                    ? elem.innerText.replace(/\r\n/g, '\n')
                    : elem.innerText.replace(/\n/g, ' ');

                if (inputId === 'amountWords') {
                    amountWordsManuallyEdited = rawText.trim().length > 0;
                }

                if (elem.dataset.dateField === 'true') {
                    const parsed = parseFlexibleDate(rawText);
                    if (parsed !== null) {
                        input.value = parsed;
                    }
                } else {
                    input.value = rawText;
                }
            });

            elem.addEventListener('blur', () => {
                const input = document.getElementById(inputId);
                if (!input) return;

                if (elem.dataset.dateField === 'true') {
                    const parsed = parseFlexibleDate(elem.innerText);
                    if (parsed !== null) {
                        input.value = parsed;
                        elem.textContent = formatDateForPreview(parsed);
                    } else if (!elem.innerText.trim()) {
                        input.value = '';
                        elem.textContent = '-';
                    }
                } else {
                    const val = elem.dataset.multiline === 'true'
                        ? elem.innerText.trim()
                        : elem.innerText.trim();
                    input.value = val;
                    if (!val) {
                        elem.textContent = elem.dataset.placeholder === '-' ? '-' : '';
                    }
                }
            });
        });
    }

    function bindMediaClickToUpload() {
        const logoContainer = document.getElementById('previewLogoContainer');
        const logoInput = document.getElementById('logoFile');
        if (logoContainer && logoInput) {
            logoContainer.addEventListener('click', () => logoInput.click());
        }

        const sigContainer = document.getElementById('previewSignatureContainer');
        const sigInput = document.getElementById('signatureFile');
        if (sigContainer && sigInput) {
            sigContainer.addEventListener('click', () => sigInput.click());
        }
    }

    // Render Edit & Preview items
    function renderItems(source = 'both') {
        const rebuildEdit = source === 'both';
        const rebuildPreview = source === 'both' || source === 'form';

        if (rebuildEdit) itemsTableBody.innerHTML = '';
        if (rebuildPreview) previewItemsBody.innerHTML = '';

        let totalQty = 0;
        let totalAmount = 0;
        let itemNumber = 0;

        lineItems.forEach((item) => {
            if (!item.isHeading) {
                itemNumber += 1;
                totalQty += parseFloat(item.quantity) || 0;
                const amount = (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0);
                totalAmount += amount;
            }

            if (rebuildEdit) {
                const trEdit = document.createElement('tr');
                if (item.isHeading) {
                    trEdit.className = 'form-heading-row';
                    trEdit.innerHTML = `
                        <td>
                            <input type="text" data-item-id="${item.id}" data-key="pkgs" value="${escapeHtml(item.pkgs)}" placeholder="Tag / Country" oninput="updateItem(${item.id}, 'pkgs', this.value, 'form')">
                        </td>
                        <td colspan="4">
                            <input type="text" data-item-id="${item.id}" data-key="description" value="${escapeHtml(item.description)}" placeholder="Section Heading (e.g. 11:11 MAKE A WISH)" oninput="updateItem(${item.id}, 'description', this.value, 'form')">
                        </td>
                        <td>
                            <button type="button" class="btn btn-small btn-danger" onclick="deleteItem(${item.id})"><i class="fa-solid fa-trash"></i></button>
                        </td>
                    `;
                } else {
                    trEdit.innerHTML = `
                        <td>
                            <input type="text" data-item-id="${item.id}" data-key="pkgs" value="${escapeHtml(item.pkgs)}" placeholder="e.g. 20 Sticks / 8&quot;" oninput="updateItem(${item.id}, 'pkgs', this.value, 'form')">
                        </td>
                        <td>
                            <input type="text" data-item-id="${item.id}" data-key="description" value="${escapeHtml(item.description)}" placeholder="Description of goods" oninput="updateItem(${item.id}, 'description', this.value, 'form')">
                        </td>
                        <td>
                            <input type="text" data-item-id="${item.id}" data-key="hsn" value="${escapeHtml(item.hsn)}" placeholder="HSN/SAC" oninput="updateItem(${item.id}, 'hsn', this.value, 'form')">
                        </td>
                        <td>
                            <input type="text" data-item-id="${item.id}" data-key="quantity" value="${escapeHtml(item.quantity)}" oninput="updateItem(${item.id}, 'quantity', this.value, 'form')">
                        </td>
                        <td>
                            <input type="text" data-item-id="${item.id}" data-key="rate" value="${escapeHtml(item.rate)}" oninput="updateItem(${item.id}, 'rate', this.value, 'form')">
                        </td>
                        <td>
                            <button type="button" class="btn btn-small btn-danger" onclick="deleteItem(${item.id})"><i class="fa-solid fa-trash"></i></button>
                        </td>
                    `;
                }
                itemsTableBody.appendChild(trEdit);
            } else if (source === 'preview') {
                // Sync updated values back into existing form inputs without losing focus
                ['pkgs', 'description', 'hsn', 'quantity', 'rate'].forEach(key => {
                    const formInput = itemsTableBody.querySelector(`input[data-item-id="${item.id}"][data-key="${key}"]`);
                    if (formInput && document.activeElement !== formInput) {
                        formInput.value = item[key] !== undefined ? item[key] : '';
                    }
                });
            }

            if (rebuildPreview) {
                const trPreview = document.createElement('tr');
                if (item.isHeading) {
                    trPreview.className = 'preview-heading-row';
                    trPreview.innerHTML = `
                        <td class="text-center"></td>
                        <td class="text-center editable-preview" contenteditable="true" data-item-id="${item.id}" data-key="pkgs" data-placeholder="Country">${escapeHtml(item.pkgs || '')}</td>
                        <td class="editable-preview" contenteditable="true" data-item-id="${item.id}" data-key="description" data-placeholder="Section Heading">${escapeHtml(item.description || '')}</td>
                        <td class="text-center"></td>
                        <td class="text-center"></td>
                        <td class="text-center" style="position: relative;"><button type="button" class="btn-preview-del-row no-print" contenteditable="false" title="Remove heading" onclick="deleteItem(${item.id})"><i class="fa-solid fa-xmark"></i></button></td>
                    `;
                } else {
                    trPreview.className = 'preview-item-row';
                    trPreview.innerHTML = `
                        <td class="text-center" style="border-bottom: none;">${itemNumber}</td>
                        <td class="editable-preview" style="border-bottom: none;" contenteditable="true" data-item-id="${item.id}" data-key="pkgs" data-placeholder="Pkgs">${escapeHtml(item.pkgs || '')}</td>
                        <td class="editable-preview" style="border-bottom: none; font-weight: bold;" contenteditable="true" data-item-id="${item.id}" data-key="description" data-placeholder="Description of goods">${escapeHtml(item.description || '')}</td>
                        <td class="text-center editable-preview" style="border-bottom: none;" contenteditable="true" data-item-id="${item.id}" data-key="hsn" data-placeholder="HSN">${escapeHtml(item.hsn || '')}</td>
                        <td class="text-center editable-preview" style="border-bottom: none;" contenteditable="true" data-item-id="${item.id}" data-key="quantity" data-placeholder="0">${escapeHtml(String(item.quantity ?? ''))}</td>
                        <td class="text-center editable-preview" style="border-bottom: none; position: relative;" contenteditable="true" data-item-id="${item.id}" data-key="rate" data-placeholder="0">${escapeHtml(String(item.rate ?? ''))}<button type="button" class="btn-preview-del-row no-print" contenteditable="false" title="Remove row" onclick="deleteItem(${item.id})"><i class="fa-solid fa-xmark"></i></button></td>
                    `;
                }

                trPreview.querySelectorAll('.editable-preview[data-item-id]').forEach(cell => {
                    const key = cell.dataset.key;
                    cell.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            cell.blur();
                        }
                    });
                    cell.addEventListener('input', () => {
                        let val = '';
                        cell.childNodes.forEach(node => {
                            if (node.nodeType === Node.TEXT_NODE) {
                                val += node.textContent;
                            }
                        });
                        updateItem(item.id, key, val.trim(), 'preview');
                    });
                });

                previewItemsBody.appendChild(trPreview);
            }
        });

        // Update Total Qty badge
        document.getElementById('previewTotalQty').textContent = totalQty;

        // Auto-calculate Amount in Words if not manually overridden
        if (totalAmount > 0 && !amountWordsManuallyEdited) {
            const words = numberToWords(totalAmount);
            const formattedWords = `${words} E.&O.E`;
            const amountWordsInput = document.getElementById('amountWords');
            const previewAmountWords = document.getElementById('previewAmountWords');
            if (amountWordsInput && document.activeElement !== amountWordsInput) {
                amountWordsInput.value = formattedWords;
            }
            if (previewAmountWords && document.activeElement !== previewAmountWords) {
                previewAmountWords.textContent = formattedWords;
            }
        }
    }

    window.updateItem = function(id, key, val, source = 'form') {
        const item = lineItems.find(i => i.id === id);
        if (item) {
            item[key] = val;
            renderItems(source);
        }
    };

    window.deleteItem = function(id) {
        if (lineItems.length <= 1) {
            alert('Purchase Order must contain at least one line item.');
            return;
        }
        lineItems = lineItems.filter(i => i.id !== id);
        renderItems('both');
    };

    function addNewLineItem(focusPreview = false) {
        const newId = Date.now();
        lineItems.push({
            id: newId,
            isHeading: false,
            pkgs: '',
            description: '',
            hsn: '',
            quantity: 0,
            rate: 0
        });
        renderItems('both');
        if (focusPreview) {
            const descCell = previewItemsBody.querySelector(`td[data-item-id="${newId}"][data-key="description"]`);
            if (descCell) descCell.focus();
        }
    }

    function addNewHeading(focusPreview = false) {
        const newId = Date.now();
        lineItems.push({
            id: newId,
            isHeading: true,
            pkgs: '',
            description: 'NEW SECTION HEADING',
            hsn: '',
            quantity: 0,
            rate: 0
        });
        renderItems('both');
        if (focusPreview) {
            const descCell = previewItemsBody.querySelector(`td[data-item-id="${newId}"][data-key="description"]`);
            if (descCell) descCell.focus();
        }
    }

    btnAddRow.addEventListener('click', () => addNewLineItem(false));
    if (btnAddHeading) {
        btnAddHeading.addEventListener('click', () => addNewHeading(false));
    }
    if (btnPreviewAddRow) {
        btnPreviewAddRow.addEventListener('click', () => addNewLineItem(true));
    }
    if (btnPreviewAddHeading) {
        btnPreviewAddHeading.addEventListener('click', () => addNewHeading(true));
    }

    btnGenRef.addEventListener('click', generateRefNumber);

    function formatDateForPreview(val) {
        if (!val) return '-';
        // Check if value is YYYY-MM-DD from calendar input
        if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
            const parts = val.split('-');
            const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
            const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
            const day = String(dateObj.getDate()).padStart(2, '0');
            const month = months[dateObj.getMonth()];
            const year = dateObj.getFullYear();
            return `${day}-${month}-${year}`;
        }
        return val;
    }

    function updatePreview() {
        for (const [inputId, previewId] of Object.entries(fieldMap)) {
            const inputElem = document.getElementById(inputId);
            const previewElem = document.getElementById(previewId);
            if (inputElem && previewElem) {
                if (document.activeElement === previewElem) continue;
                if (inputId === 'poDate' || inputId === 'buyerOrderDate') {
                    previewElem.textContent = formatDateForPreview(inputElem.value);
                } else {
                    previewElem.textContent = inputElem.value || '-';
                }
            }
        }
        // Update handwritten signature script text
        const sigNameElem = document.getElementById('signatoryName');
        const sigName = sigNameElem ? sigNameElem.value : '';
        const sigElem = document.getElementById('signatureScript');
        if (sigElem) {
            sigElem.textContent = sigName || 'Signature';
        }
    }

    // Company Logo Upload Handler
    const logoFileInput = document.getElementById('logoFile');
    const btnClearLogo = document.getElementById('btnClearLogo');
    const previewLogoContainer = document.getElementById('previewLogoContainer');
    const previewLogoImg = document.getElementById('previewLogoImg');

    if (logoFileInput) {
        logoFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    previewLogoImg.src = event.target.result;
                    previewLogoContainer.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });
    }

    if (btnClearLogo) {
        btnClearLogo.addEventListener('click', () => {
            if (logoFileInput) logoFileInput.value = '';
            previewLogoImg.src = 'logo.png';
        });
    }

    // Signature File Upload Handler
    const signatureFileInput = document.getElementById('signatureFile');
    const btnClearSig = document.getElementById('btnClearSig');
    const previewSignatureImg = document.getElementById('previewSignatureImg');
    const previewSignatureText = document.getElementById('previewSignatureText');

    if (signatureFileInput) {
        signatureFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    previewSignatureImg.src = event.target.result;
                    previewSignatureImg.style.display = 'block';
                    previewSignatureText.style.display = 'none';
                };
                reader.readAsDataURL(file);
            }
        });
    }

    if (btnClearSig) {
        btnClearSig.addEventListener('click', () => {
            if (signatureFileInput) signatureFileInput.value = '';
            previewSignatureImg.src = '';
            previewSignatureImg.style.display = 'none';
            previewSignatureText.style.display = 'block';
        });
    }

    // Template Selection Handler
    const templateSelect = document.getElementById('templateSelect');
    if (templateSelect) {
        templateSelect.addEventListener('change', function () {
            const selected = this.value;
            const poDoc = document.getElementById('poDocument');
            if (poDoc) {
                // Remove existing template classes
                poDoc.classList.remove('template-classic', 'template-modern', 'template-minimal');
                // Add the selected template class
                poDoc.classList.add(`template-${selected}`);
            }
        });
    }

    function numberToWords(num) {
        const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
        const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

        num = Math.floor(num);
        if (num === 0) return 'Zero';
        if (num === 10500) return 'Ten Thousand Five Hundred';

        function inWords(n) {
            if ((n = n.toString()).length > 9) return 'overflow';
            let n_array = ('000000000' + n).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
            if (!n_array) return '';
            let str = '';
            str += (n_array[1] != 0) ? (a[Number(n_array[1])] || b[n_array[1][0]] + ' ' + a[n_array[1][1]]) + 'Crore ' : '';
            str += (n_array[2] != 0) ? (a[Number(n_array[2])] || b[n_array[2][0]] + ' ' + a[n_array[2][1]]) + 'Lakh ' : '';
            str += (n_array[3] != 0) ? (a[Number(n_array[3])] || b[n_array[3][0]] + ' ' + a[n_array[3][1]]) + 'Thousand ' : '';
            str += (n_array[4] != 0) ? (a[Number(n_array[4])] || b[n_array[4][0]] + ' ' + a[n_array[4][1]]) + 'Hundred ' : '';
            str += (n_array[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n_array[5])] || b[n_array[5][0]] + ' ' + a[n_array[5][1]]) : '';
            return str.trim();
        }

        return inWords(num);
    }

    function loadFragrancePoData() {
        document.getElementById('refNo').value = '1226-01,02 & 5';
        if (!document.getElementById('poDate').value) {
            document.getElementById('poDate').value = new Date().toISOString().split('T')[0];
        }
        document.getElementById('poSubject').value = 'Order for Supply of Incense Sticks (Fragrances)';
        document.getElementById('buyerOrderNo').value = 'PO No. 1226';
        document.getElementById('buyerOrderDate').value = '';
        document.getElementById('supplierName').value = 'Mohini Enterprises';
        document.getElementById('supplierAddress').value = 'Shahpur- Mubarakpur - Ladawali, Kokarpur, Moradabad\n244504(U.P.)';
        document.getElementById('supplierGstin').value = '09ALGPP0253R1ZJ';
        document.getElementById('supplierMobile').value = '7078663938/8194073656';

        document.getElementById('companyName').value = 'HELP US GREEN LLP';
        document.getElementById('companyAddress').value = 'C-8/3SITE-1 Industrial Area Panki, Kanpur- 208022 Uttar Pradesh -India';
        document.getElementById('companyGstin').value = '09AAMFH5783P1ZC';
        document.getElementById('companyEmail').value = 'hello@helpusgreen.com';

        document.getElementById('amountWords').value = '';
        amountWordsManuallyEdited = false;

        document.getElementById('signatoryName').value = 'Karan Rastogi';
        document.getElementById('signatoryTitle').value = 'Partner';

        const p = '20 Sticks / Size 8';
        let idSeq = 100;
        lineItems = [
            { id: idSeq++, isHeading: true, pkgs: 'INDIA', description: 'FRAGRANCE NAME', hsn: '', quantity: '', rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'ROSE PETAL & LVY', hsn: '', quantity: 500, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'MAGNOLIA SANTAL', hsn: '', quantity: 500, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'NEROLI & GRAPEFRUIT', hsn: '', quantity: 500, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'OUD BOUQUET', hsn: '', quantity: 500, rate: '' },

            { id: idSeq++, isHeading: true, pkgs: 'INDIA', description: '11:11 MAKE A WISH', hsn: '', quantity: '', rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'ABUNDANCE (RICH VANILLA AMBER)', hsn: '', quantity: 500, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'STRENGTH (LEATHER OUD)', hsn: '', quantity: 500, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'CONFIDENCE (FRANKINCENSE & BERGAMOT)', hsn: '', quantity: 500, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'GOOD HEALTH (EUCALYPTUS WHITESAGE)', hsn: '', quantity: 500, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'PEACE (LAVENDER CHAMOMILE)', hsn: '', quantity: 500, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'HAPPINESS (PEACH & BERRIES)', hsn: '', quantity: 500, rate: '' },

            { id: idSeq++, isHeading: true, pkgs: 'USA', description: 'BEACH PLEASE', hsn: '', quantity: '', rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'ORANGE ZEST-TINI', hsn: '', quantity: 2000, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'MEDITERRANEAB FIG', hsn: '', quantity: 2000, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'BLUE OUD', hsn: '', quantity: 2000, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'COCONUT PARADISE', hsn: '', quantity: 2000, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'AQUA CREST', hsn: '', quantity: 2000, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'MAHOGANY DRIFTWOOD', hsn: '', quantity: 2000, rate: '' },

            { id: idSeq++, isHeading: true, pkgs: 'USA', description: 'SMELL LIKE SUMMER', hsn: '', quantity: '', rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'SEA BREEZE', hsn: '', quantity: 1000, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'ROSEMARY & PATCHOULI', hsn: '', quantity: 1000, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'COCONUT COVE', hsn: '', quantity: 1000, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'LEMON VERBENA', hsn: '', quantity: 1000, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'ROSE PLUM', hsn: '', quantity: 1000, rate: '' },
            { id: idSeq++, isHeading: false, pkgs: p, description: 'CRANBERRY OASIS', hsn: '', quantity: 1000, rate: '' }
        ];

        renderItems('both');
        updatePreview();
    }

    if (btnLoadFragrancePo) {
        btnLoadFragrancePo.addEventListener('click', loadFragrancePoData);
    }

    // Load exact sample data matching user reference PDF PO 4.pdf
    btnSampleData.addEventListener('click', () => {
        document.getElementById('refNo').value = 'PO/ME/26-27/014';
        document.getElementById('poDate').value = '2026-08-13';
        document.getElementById('poSubject').value = 'Order for Supply of Paper Jharokha';
        document.getElementById('buyerOrderNo').value = 'ORD-2026-99';
        document.getElementById('buyerOrderDate').value = '2026-08-10';
        document.getElementById('supplierName').value = 'Mohini Enterprises';
        document.getElementById('supplierAddress').value = 'Shahpur- Mubarakpur - Ladawali, Kokarpur, Moradabad\n244504(U.P.)';
        document.getElementById('supplierGstin').value = '09ALGPP0253R1ZJ';
        document.getElementById('supplierMobile').value = '7078663938/8194073656';

        document.getElementById('companyName').value = 'HELP US GREEN LLP';
        document.getElementById('companyAddress').value = 'C-8/3SITE-1 Industrial Area Panki, Kanpur- 208022 Uttar Pradesh -India';
        document.getElementById('companyGstin').value = '09AAMFH5783P1ZC';
        document.getElementById('companyEmail').value = 'hello@helpusgreen.com';

        document.getElementById('amountWords').value = 'Ten Thousand Five Hundred E.&O.E';
        amountWordsManuallyEdited = false;

        document.getElementById('signatoryName').value = 'Karan Rastogi';
        document.getElementById('signatoryTitle').value = 'Partner';

        lineItems = [
            { id: 1, pkgs: '', description: '3049 Mini Deepak Frills', hsn: '4817', quantity: 1000, rate: 10.50 }
        ];

        renderItems('both');
        updatePreview();
    });

    btnReset.addEventListener('click', () => {
        if (confirm('Are you sure you want to reset all fields?')) {
            document.getElementById('poForm').reset();
            amountWordsManuallyEdited = false;
            lineItems = [
                { id: Date.now(), pkgs: '', description: '', hsn: '', quantity: 0, rate: 0 }
            ];
            renderItems('both');
            updatePreview();
        }
    });

    btnPrint.addEventListener('click', () => {
        window.print();
    });

    btnDownloadPdf.addEventListener('click', () => {
        const element = document.getElementById('poDocument');
        const refNo = (document.getElementById('refNo').value || 'PO').replace(/[\\/\\:]/g, '_');

        // Configure PDF generation with exact A4 1:1 dimensions matching the preview
        const opt = {
            margin: 0,
            filename: `${refNo}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: {
                scale: 2,
                useCORS: true,
                logging: false,
                scrollY: 0,
                scrollX: 0,
                backgroundColor: '#ffffff'
            },
            pagebreak: { mode: ['css', 'legacy'], avoid: ['tr', '.words-row', '.terms-row', '.company-footer-row'] },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        btnDownloadPdf.disabled = true;
        btnDownloadPdf.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generating PDF...';
        element.classList.add('is-exporting');

        // Use html2pdf to generate a single-page PDF matching the preview layout
        html2pdf().set(opt).from(element).save().then(() => {
            element.classList.remove('is-exporting');
            btnDownloadPdf.disabled = false;
            btnDownloadPdf.innerHTML = '<i class="fa-solid fa-file-pdf"></i> Download PDF';
        }).catch(err => {
            console.error('PDF Generation error:', err);
            element.classList.remove('is-exporting');
            btnDownloadPdf.disabled = false;
            btnDownloadPdf.innerHTML = '<i class="fa-solid fa-file-pdf"></i> Download PDF';
            alert('PDF generation failed. Please check console.');
        });
    });

    const btnDownloadDoc = document.getElementById('btnDownloadDoc');

    function imageElementToDataUrl(imgEl) {
        if (!imgEl || imgEl.style.display === 'none' || !imgEl.getAttribute('src')) return '';
        const src = imgEl.getAttribute('src');
        if (src.startsWith('data:')) return src;
        try {
            if (!imgEl.complete || imgEl.naturalWidth === 0) return src;
            const canvas = document.createElement('canvas');
            canvas.width = imgEl.naturalWidth;
            canvas.height = imgEl.naturalHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(imgEl, 0, 0);
            return canvas.toDataURL('image/png');
        } catch (e) {
            return src;
        }
    }

    function getPreviewText(id, fallback = '') {
        const el = document.getElementById(id);
        return el ? el.innerText.trim() : fallback;
    }

    function buildWordCompatibleHtml() {
        const logoDataUrl = imageElementToDataUrl(document.getElementById('previewLogoImg'));
        const sigImgEl = document.getElementById('previewSignatureImg');
        const sigDataUrl = (sigImgEl && sigImgEl.style.display !== 'none') ? imageElementToDataUrl(sigImgEl) : '';

        const supplierName = escapeHtml(getPreviewText('previewSupplierName'));
        const supplierAddress = escapeHtml(getPreviewText('previewSupplierAddress')).replace(/\n/g, '<br>');
        const supplierGstin = escapeHtml(getPreviewText('previewSupplierGstin'));
        const supplierMobile = escapeHtml(getPreviewText('previewSupplierMobile'));

        const refNo = escapeHtml(getPreviewText('previewRefNo'));
        const poDate = escapeHtml(getPreviewText('previewPoDate', '-'));
        const buyerOrderNo = escapeHtml(getPreviewText('previewBuyerOrderNo', '-'));
        const buyerOrderDate = escapeHtml(getPreviewText('previewBuyerOrderDate', '-'));
        const poSubject = escapeHtml(getPreviewText('previewPoSubject'));

        const totalQty = escapeHtml(getPreviewText('previewTotalQty', '0'));
        const amountWords = escapeHtml(getPreviewText('previewAmountWords'));
        const paymentTerms = escapeHtml(getPreviewText('previewPaymentTerms', '-'));
        const otherRef = escapeHtml(getPreviewText('previewOtherRef', '-'));

        const companyName = escapeHtml(getPreviewText('previewCompanyName'));
        const companyAddress = escapeHtml(getPreviewText('previewCompanyAddressShort'));
        const companyGstin = escapeHtml(getPreviewText('previewCompanyGstin'));
        const companyEmail = escapeHtml(getPreviewText('previewCompanyEmail'));
        const signatoryName = escapeHtml(getPreviewText('previewSignatoryName'));
        const signatoryTitle = escapeHtml(getPreviewText('previewSignatoryTitle'));

        let docItemNum = 0;
        const itemRowsHtml = lineItems.map((item) => {
            if (item.isHeading) {
                return `
                    <tr style="background-color:#f1f5f9; page-break-inside:avoid;">
                        <td style="border-top:1px solid #000; border-bottom:1px solid #000; border-right:1px solid #000; padding:5px 4px; background:#f1f5f9;"></td>
                        <td style="border-top:1px solid #000; border-bottom:1px solid #000; border-right:1px solid #000; padding:5px 6px; text-align:center; font-weight:bold; font-size:12.5px; background:#f1f5f9;">${escapeHtml(item.pkgs || '')}</td>
                        <td style="border-top:1px solid #000; border-bottom:1px solid #000; border-right:1px solid #000; padding:5px 6px; font-weight:bold; font-size:12.5px; text-transform:uppercase; background:#f1f5f9;">${escapeHtml(item.description || '')}</td>
                        <td style="border-top:1px solid #000; border-bottom:1px solid #000; border-right:1px solid #000; padding:5px 4px; background:#f1f5f9;"></td>
                        <td style="border-top:1px solid #000; border-bottom:1px solid #000; border-right:1px solid #000; padding:5px 4px; background:#f1f5f9;"></td>
                        <td style="border-top:1px solid #000; border-bottom:1px solid #000; padding:5px 4px; background:#f1f5f9;"></td>
                    </tr>
                `;
            }
            docItemNum += 1;
            return `
                <tr style="page-break-inside:avoid;">
                    <td style="border-right:1px solid #000; padding:4px 4px; text-align:center; vertical-align:top; font-size:13px;">${docItemNum}</td>
                    <td style="border-right:1px solid #000; padding:4px 6px; vertical-align:top; font-size:13px;">${escapeHtml(item.pkgs || '')}</td>
                    <td style="border-right:1px solid #000; padding:4px 6px; vertical-align:top; font-size:13px;"><strong>${escapeHtml(item.description || '')}</strong></td>
                    <td style="border-right:1px solid #000; padding:4px 4px; text-align:center; vertical-align:top; font-size:13px;">${escapeHtml(item.hsn || '')}</td>
                    <td style="border-right:1px solid #000; padding:4px 4px; text-align:center; vertical-align:top; font-size:13px;">${escapeHtml(String(item.quantity ?? ''))}</td>
                    <td style="padding:4px 4px; text-align:center; vertical-align:top; font-size:13px;">${escapeHtml(String(item.rate ?? ''))}</td>
                </tr>
            `;
        }).join('');

        // Only add tall filler row for short POs so lengthy POs split cleanly across 2 pages
        const fillerHeightPx = lineItems.length <= 10 ? Math.max(80, 260 - (lineItems.length * 24)) : 0;
        const fillerRowHtml = fillerHeightPx > 0 ? `
            <tr style="height:${fillerHeightPx}px;">
                <td style="border-right:1px solid #000; height:${fillerHeightPx}px;">&nbsp;</td>
                <td style="border-right:1px solid #000;">&nbsp;</td>
                <td style="border-right:1px solid #000;">&nbsp;</td>
                <td style="border-right:1px solid #000;">&nbsp;</td>
                <td style="border-right:1px solid #000;">&nbsp;</td>
                <td>&nbsp;</td>
            </tr>
        ` : '';

        const logoHtml = logoDataUrl
            ? `<div style="margin-bottom:6px;"><img src="${logoDataUrl}" alt="Company Logo" style="max-height:55px; max-width:180px;" /></div>`
            : '';

        const sigHtml = sigDataUrl
            ? `<img src="${sigDataUrl}" alt="Signature" style="max-height:70px; max-width:170px; margin-top:14px;" />`
            : `<div style="font-family:'Caveat',cursive; font-size:22px; color:#1e3a8a; margin-top:20px;">${signatoryName || 'Signature'}</div>`;

        return `
            <div style="font-family:'Times New Roman', Times, serif; color:#000000; width:100%;">
                <div style="text-align:center; margin-bottom:8px;">
                    ${logoHtml}
                    <div style="font-size:18px; font-weight:bold; letter-spacing:1px; text-transform:uppercase; text-decoration:underline;">PURCHASE ORDER</div>
                </div>

                <table style="width:100%; border-collapse:collapse; border:1.5px solid #000000; font-family:'Times New Roman', Times, serif; color:#000000;">
                    <!-- Header Split Row -->
                    <tr>
                        <td style="width:55%; border-right:1px solid #000000; border-bottom:1px solid #000000; padding:6px 10px; vertical-align:top;">
                            <div style="font-size:12.5px; margin-bottom:2px;">Supplier (Bill from)</div>
                            <div style="font-size:15.5px; font-weight:bold;">${supplierName}</div>
                            <div style="font-size:12px; margin:2px 0 4px 0;">${supplierAddress}</div>
                            <div style="font-size:13.5px; font-weight:bold;">GSTIN : ${supplierGstin}</div>
                            <div style="font-size:13.5px; font-weight:bold;">Mob:${supplierMobile}</div>
                        </td>
                        <td style="width:45%; border-bottom:1px solid #000000; padding:0; vertical-align:top;">
                            <table style="width:100%; border-collapse:collapse;">
                                <tr>
                                    <td style="width:50%; border-right:1px solid #000000; border-bottom:1px solid #000000; padding:6px 8px; vertical-align:top;">
                                        <div style="font-size:12.5px;">Ref:</div>
                                        <div style="font-size:13.5px; font-weight:bold; margin-top:2px;">${refNo}</div>
                                    </td>
                                    <td style="width:50%; border-bottom:1px solid #000000; padding:6px 8px; vertical-align:top;">
                                        <div style="font-size:12.5px;">Dated:</div>
                                        <div style="font-size:13.5px; font-weight:bold; margin-top:2px;">${poDate}</div>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="width:50%; border-right:1px solid #000000; padding:6px 8px; vertical-align:top;">
                                        <div style="font-size:12.5px;">Buyer's Order No.</div>
                                        <div style="font-size:13.5px; font-weight:bold; margin-top:2px;">${buyerOrderNo}</div>
                                    </td>
                                    <td style="width:50%; padding:6px 8px; vertical-align:top;">
                                        <div style="font-size:12.5px;">Dated</div>
                                        <div style="font-size:13.5px; font-weight:bold; margin-top:2px;">${buyerOrderDate}</div>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Subject Row -->
                    <tr>
                        <td colspan="2" style="border-bottom:1px solid #000000; padding:6px 10px; font-size:14.5px;">
                            <strong>Subject:</strong> ${poSubject}
                        </td>
                    </tr>

                    <!-- Items Table -->
                    <tr>
                        <td colspan="2" style="padding:0;">
                            <table style="width:100%; border-collapse:collapse; table-layout:fixed;">
                                <thead>
                                    <tr>
                                        <th style="width:7%; border-right:1px solid #000; border-bottom:1px solid #000; padding:5px 4px; font-size:11px; text-align:center;">Sl. No.</th>
                                        <th style="width:18%; border-right:1px solid #000; border-bottom:1px solid #000; padding:5px 4px; font-size:11px; text-align:center;">No. &amp;Kind of Pkgs.</th>
                                        <th style="width:43%; border-right:1px solid #000; border-bottom:1px solid #000; padding:5px 4px; font-size:11px; text-align:center;">Description of Goods</th>
                                        <th style="width:14%; border-right:1px solid #000; border-bottom:1px solid #000; padding:5px 4px; font-size:11px; text-align:center;">HSN/SAC</th>
                                        <th style="width:9%; border-right:1px solid #000; border-bottom:1px solid #000; padding:5px 4px; font-size:11px; text-align:center;">Qty</th>
                                        <th style="width:9%; border-bottom:1px solid #000; padding:5px 4px; font-size:11px; text-align:center;">Rate</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${itemRowsHtml}
                                    ${fillerRowHtml}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td style="border-top:1px solid #000; border-right:1px solid #000; border-bottom:1px solid #000; padding:5px 4px;"></td>
                                        <td style="border-top:1px solid #000; border-right:1px solid #000; border-bottom:1px solid #000; padding:5px 4px;"></td>
                                        <td style="border-top:1px solid #000; border-right:1px solid #000; border-bottom:1px solid #000; padding:5px 6px; text-align:right; font-size:13.5px;"><strong>Total</strong></td>
                                        <td style="border-top:1px solid #000; border-right:1px solid #000; border-bottom:1px solid #000; padding:5px 4px;"></td>
                                        <td style="border-top:1px solid #000; border-right:1px solid #000; border-bottom:1px solid #000; padding:5px 4px; text-align:center; font-size:13.5px;"><strong>${totalQty}</strong></td>
                                        <td style="border-top:1px solid #000; border-bottom:1px solid #000; padding:5px 4px;"></td>
                                    </tr>
                                </tfoot>
                            </table>
                        </td>
                    </tr>

                    <!-- Amount in Words -->
                    <tr>
                        <td colspan="2" style="border-bottom:1px solid #000000; padding:6px 10px;">
                            <table style="width:100%; border-collapse:collapse;">
                                <tr>
                                    <td style="width:36%; font-size:13.5px; font-weight:bold;">Amount Chargeable (in words)</td>
                                    <td style="width:64%; font-size:13.5px; font-weight:bold; font-style:italic; text-align:right;">${amountWords}</td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Payment & Other References -->
                    <tr>
                        <td colspan="2" style="border-bottom:1px solid #000000; padding:8px 10px; font-size:13.5px;">
                            <div><strong>Mode/Terms of Payment :</strong> ${paymentTerms}</div>
                            <div style="margin-top:6px;"><strong>Other References:</strong> ${otherRef}</div>
                        </td>
                    </tr>

                    <!-- Company Footer & Signatory -->
                    <tr>
                        <td colspan="2" style="padding:8px 10px;">
                            <table style="width:100%; border-collapse:collapse;">
                                <tr>
                                    <td style="width:60%; vertical-align:top; font-size:13.5px;">
                                        <div style="font-weight:bold; margin-bottom:4px;">For ${companyName} ${companyAddress}</div>
                                        <div style="font-size:13px; margin-top:2px;">Company's GSTIN/UIN: <strong>${companyGstin}</strong></div>
                                        <div style="font-size:13px; margin-top:2px;">E-Mail: ${companyEmail}</div>
                                        <div style="margin-top:14px;">
                                            <div>${signatoryName}</div>
                                            <div>${signatoryTitle}</div>
                                        </div>
                                    </td>
                                    <td style="width:40%; vertical-align:top; text-align:center;">
                                        <div style="font-size:13px; font-weight:bold;">Authorised Signatory</div>
                                        <div>${sigHtml}</div>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </div>
        `;
    }

    btnDownloadDoc.addEventListener('click', () => {
        const refNo = (document.getElementById('refNo').value || 'PurchaseOrder').replace(/[\\/\\:]/g, '_');
        const previewHtml = buildWordCompatibleHtml();
        const wordDocHtml = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' 
                  xmlns:w='urn:schemas-microsoft-com:office:word' 
                  xmlns='http://www.w3.org/TR/REC-html40'>
            <head>
                <meta charset='utf-8'>
                <!--[if gte mso 9]>
                <xml>
                    <w:WordDocument>
                        <w:View>Print</w:View>
                        <w:Zoom>100</w:Zoom>
                        <w:DoNotOptimizeForBrowser/>
                    </w:WordDocument>
                </xml>
                <![endif]-->
                <style>
                    @page { size: A4 portrait; margin: 10mm 12mm 10mm 12mm; }
                    body { margin: 0; padding: 0; font-family: 'Times New Roman', Times, serif; }
                    table { border-collapse: collapse; }
                </style>
            </head>
            <body>
                ${previewHtml}
            </body>
            </html>`;
        const blob = new Blob(['\ufeff', wordDocHtml], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${refNo}.doc`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    function escapeHtml(str) {
        return String(str || '').replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    init();
});
