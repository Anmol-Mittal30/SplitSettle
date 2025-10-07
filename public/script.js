// --- Element Selection ---
const splitTitleInput = document.getElementById('split-title');
const billTotalInput = document.getElementById('bill-total');
const customTipInput = document.getElementById('custom-tip');
const tipButtons = document.querySelectorAll('.tip-btn');
const participantsContainer = document.getElementById('participants-container');
const addParticipantBtn = document.getElementById('add-participant-btn');
const saveSplitBtn = document.getElementById('save-split-btn');
const resultContainer = document.getElementById('result-link-container');
const shareableLinkInput = document.getElementById('shareable-link');
const copyLinkBtn = document.getElementById('copy-link-btn');
const flashMessage = document.getElementById('flash-message');


let tipPercentage = 10; // Default tip

// Functions 

// --- Flash Message Function ---
function showFlashMessage(message, type = 'success') {
    flashMessage.textContent = message;
    flashMessage.className = `flash-message ${type} show`;
    setTimeout(() => {
        flashMessage.classList.remove('show');
    }, 4000); // Hide after 4 seconds
}

// ---  Add Participant Management Functions ---
function addParticipantRow() {
    const participantRow = document.createElement('div');
    participantRow.className = 'input-group';
    participantRow.innerHTML = `
        <input type="text" class="form-control participant-name" placeholder="Name">
        <input type="text" class="form-control participant-paypal" placeholder="PayPal Username/Email">
        <button class="btn btn-outline-danger remove-btn" type="button" title="Remove Participant">
            <i class="bi bi-trash-fill"></i>
        </button>
    `;
    participantsContainer.appendChild(participantRow);
}

// ---  Remove Participant Handle  ---
function handleParticipantAction(e) {
    const removeBtn = e.target.closest('.remove-btn');
    if (removeBtn) {
        removeBtn.closest('.input-group').remove();
    }
}

// --- Save Split and Generate Link ---
async function saveSplit() {
    const title = splitTitleInput.value.trim();
    const billTotal = parseFloat(billTotalInput.value);
    
    const participants = [];
    document.querySelectorAll('#participants-container .input-group').forEach(row => {
        const name = row.querySelector('.participant-name').value.trim();
        const paypalUser = row.querySelector('.participant-paypal').value.trim();
        if (name && paypalUser) {
            participants.push({ name, paypalUser });
        }
    });

    //  Use flash message for  validation errors
    if (!title || !billTotal || participants.length === 0) {
        showFlashMessage('Please fill out the title, bill total, and at least one participant.', 'error');
        return;
    }

    const payload = { title, billTotal, tipPercentage, participants };
    
    try {
        saveSplitBtn.textContent = 'Saving...';
        saveSplitBtn.disabled = true;

        const response = await fetch('/api/split', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error('Failed to save the split.');

        const result = await response.json();
        const shareableLink = `${window.location.origin}/split/${result.id}`;
        
        shareableLinkInput.value = shareableLink;
        resultContainer.classList.remove('hidden');
        showFlashMessage('Split created successfully!');

    } catch (error) {
        console.error(error);
        showFlashMessage('An error occurred. Please try again.', 'error');
    } finally {
        saveSplitBtn.textContent = 'Save & Get Shareable Link';
        saveSplitBtn.disabled = false;
    }
}

// --- Copy Link to Clipboard ---
function copyLink() {
    shareableLinkInput.select();
    document.execCommand('copy');
    copyLinkBtn.textContent = 'Copied!';
    setTimeout(() => { copyLinkBtn.textContent = 'Copy'; }, 2000);
}

// --- Event Listeners  already shows ---
addParticipantRow();
addParticipantRow();

addParticipantBtn.addEventListener('click', addParticipantRow);
participantsContainer.addEventListener('click', handleParticipantAction);


// --- Tip Selection Logic ---
tipButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        tipButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        tipPercentage = parseFloat(e.target.dataset.tip);
        customTipInput.value = '';
    });
});

// --- Custom Tip Input Logic ---
customTipInput.addEventListener('input', (e) => {
    tipPercentage = parseFloat(e.target.value) || 0;
    document.querySelectorAll('.tip-btn').forEach(btn => btn.classList.remove('active'));
});

saveSplitBtn.addEventListener('click', saveSplit);
copyLinkBtn.addEventListener('click', copyLink);