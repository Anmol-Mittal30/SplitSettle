document.addEventListener('DOMContentLoaded', async () => {
    const splitId = window.location.pathname.split('/').pop();
    const splitTitleDisplay = document.getElementById('split-title-display');
    const participantsList = document.getElementById('participants-list');
    const fakePaymentModal = document.getElementById('fake-payment-modal');
    const confirmFakePaymentBtn = document.getElementById('confirm-fake-payment-btn');
    const closeModalBtn = document.querySelector('.modal-close-btn');
    const flashMessage = document.getElementById('flash-message');

    if (!splitId) {
        splitTitleDisplay.textContent = 'Split Not Found';
        return;
    }

    // ---  Flash Message Function ---
    function showFlashMessage(message, type = 'success') {
        flashMessage.textContent = message;
        flashMessage.className = `flash-message ${type} show`;
        setTimeout(() => {
            flashMessage.classList.remove('show');
        }, 4000); // Hide after 4 seconds
    }

    // Function to update the UI  Button for a specific participant to who  "Paid"
    function markParticipantAsPaid(participantId) {
        const participantElement = document.querySelector(`[data-participant-id="${participantId}"]`);
        if (participantElement) {
            const paymentContainer = participantElement.querySelector('.payment-actions');
            paymentContainer.innerHTML = `<span class="paid-badge">Paid <i class="bi bi-check-circle-fill"></i></span>`;
        }
    }

    // --- Fake Payment Modal Logic ---
    function openFakePaymentModal(participantId, amount) {
        fakePaymentModal.dataset.participantId = participantId;
        confirmFakePaymentBtn.textContent = `Confirm Payment: $${amount.toFixed(2)}`;
        fakePaymentModal.classList.remove('hidden');
    }

    // --- Close Fake Payment Modal ---
    function closeFakePaymentModal() {
        fakePaymentModal.classList.add('hidden');
    }


    // --- Handle Fake Payment Confirmation ---
    async function handleFakePayment() {
        const participantId = fakePaymentModal.dataset.participantId;
        confirmFakePaymentBtn.textContent = 'Processing...';
        
        try {
            const res = await fetch(`/api/split/${splitId}/participant/${participantId}/mark-paid`, { method: 'POST' });
            if (res.ok) {
                markParticipantAsPaid(participantId);
                closeFakePaymentModal();
                showFlashMessage('Payment simulated successfully!'); // Use flash message
            } else {
                throw new Error('Failed to mark as paid.');
            }
        } catch (err) {
            console.error(err);
            showFlashMessage('An error occurred during simulation.', 'error'); // Use flash message
        } finally {
            confirmFakePaymentBtn.textContent = 'Confirm Payment';
        }
    }

    // --- Initial Page Load Logic ---
    try {
        const response = await fetch(`/api/split/${splitId}`);
        if (!response.ok) throw new Error('Split not found or server error.');

        const splitData = await response.json();
        
        document.title = `Split: ${splitData.title}`;
        splitTitleDisplay.textContent = splitData.title;
        document.getElementById('total-bill-display').textContent = `$${splitData.billTotal.toFixed(2)}`;
        document.getElementById('tip-display').textContent = `${splitData.tipPercentage}%`;
        document.getElementById('amount-per-person-display').textContent = `$${splitData.amountPerPerson.toFixed(2)}`;
        
        participantsList.innerHTML = ''; 

        splitData.participants.forEach(person => {
            const item = document.createElement('div');
            item.className = 'participant-list-item';
            item.dataset.participantId = person._id;

            let paymentContent;
            if (person.isPaid) {
                paymentContent = `<span class="paid-badge">Paid <i class="bi bi-check-circle-fill"></i></span>`;
            } else {
                paymentContent = `
                    <div class="payment-options">
                        <div class="payment-container" id="paypal-button-container-${person._id}"></div>
                        <button class="btn btn-sm btn-outline-primary simulate-btn" data-participant-id="${person._id}">Simulate</button>
                    </div>`;
            }

            item.innerHTML = `
                <div class="participant-details">
                    <span class="name">${person.name}</span>
                    <span class="paypal-user">${person.paypalUser}</span>
                </div>
                <div class="payment-actions">${paymentContent}</div>
            `;
            participantsList.appendChild(item);

            if (!person.isPaid) {
                paypal.Buttons({
                    createOrder: async () => {
                        const res = await fetch('/api/paypal/create-order', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ splitId, participantId: person._id })
                        });
                        const order = await res.json();
                        return order.orderID;
                    },
                    onApprove: async (data) => {
                        const res = await fetch('/api/paypal/capture-order', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ orderID: data.orderID, splitId, participantId: person._id })
                        });
                        if (res.ok) {
                            markParticipantAsPaid(person._id);
                            showFlashMessage('Payment successful!'); // Use flash message
                        } else {
                            showFlashMessage('Payment failed. Please try again.', 'error'); // Use flash message
                        }
                    }
                }).render(`#paypal-button-container-${person._id}`);
            }
        });

        document.querySelectorAll('.simulate-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const participantId = btn.dataset.participantId;
                openFakePaymentModal(participantId, splitData.amountPerPerson);
            });
        });

    } catch (error) {
        console.error(error);
        splitTitleDisplay.textContent = 'Error: Split Not Found';
    }


    // --- Event Listeners ---
    closeModalBtn.addEventListener('click', closeFakePaymentModal);
    fakePaymentModal.addEventListener('click', (e) => {
        if (e.target === fakePaymentModal) closeFakePaymentModal();
    });
    confirmFakePaymentBtn.addEventListener('click', handleFakePayment);
});