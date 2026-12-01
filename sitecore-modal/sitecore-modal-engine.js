
(function () {
    // Prevent the engine from being initialised twice.
    if (window.__sitecoreModalEngineLoaded) return;
    window.__sitecoreModalEngineLoaded = true;

    const MODAL_SELECTOR = '.sitecore-modal';
    const OPEN_CLASS = 'is-open';

    let previousFocus = null;
    const initialized = new WeakSet();

    // Find a modal by its unique class.
    function findModal(slug) {
        if (!/^[a-z0-9-]+$/i.test(slug)) return null;

        return document.querySelector(
            MODAL_SELECTOR + '.modal-' + slug
        );
    }

    // Open a modal.
    function openModal(modal) {
        if (!modal) return;

        // Close any other currently open modal.
        document.querySelectorAll(
            MODAL_SELECTOR + '.' + OPEN_CLASS
        ).forEach(closeModal);

        previousFocus = document.activeElement;

        modal.classList.add(OPEN_CLASS);
        modal.setAttribute('aria-hidden', 'false');

        document.body.classList.add('sitecore-modal-open');

        // Move keyboard focus into the modal.
        const focusable = modal.querySelector(
            'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );

        if (focusable) {
            focusable.focus();
        } else {
            modal.setAttribute('tabindex', '-1');
            modal.focus();
        }
    }

    // Close a modal.
    function closeModal(modal) {
        if (!modal) return;

        modal.classList.remove(OPEN_CLASS);
        modal.setAttribute('aria-hidden', 'true');

        if (!document.querySelector(
            MODAL_SELECTOR + '.' + OPEN_CLASS
        )) {
            document.body.classList.remove('sitecore-modal-open');

            if (previousFocus && previousFocus.focus) {
                previousFocus.focus();
            }
        }
    }

    // Initialise modal instances.
    function initialiseModals() {
        const modals = document.querySelectorAll(MODAL_SELECTOR);

        if (!modals.length) return;

        // Only hide modal content after the engine is ready.
        document.documentElement.classList.add(
            'sitecore-modal-js-ready'
        );

        modals.forEach(function (modal) {
            if (initialized.has(modal)) return;

            initialized.add(modal);

            modal.setAttribute('role', 'dialog');
            modal.setAttribute('aria-modal', 'true');
            modal.setAttribute('aria-hidden', 'true');

            // Read the automatic delay from the CSS class.
            const delayClass = Array.from(modal.classList).find(
                className => /^modal-delay-\d+$/.test(className)
            );

            if (delayClass) {
                const delay = parseInt(
                    delayClass.replace('modal-delay-', ''),
                    10
                );

                if (delay > 0) {
                    window.setTimeout(function () {
                        openModal(modal);
                    }, delay);
                }
            }
        });
    }

    // Handle author-created links and buttons.
    document.addEventListener('click', function (event) {
        const link = event.target.closest('a[href]');

        if (link) {
            const href = link.getAttribute('href') || '';

            // Close trigger.
            if (href === '#close-modal') {
                const modal = link.closest(MODAL_SELECTOR);

                if (modal) {
                    event.preventDefault();
                    closeModal(modal);
                }

                return;
            }

            // Open trigger.
            const match = href.match(
                /^#open-modal-([a-z0-9-]+)$/i
            );

            if (match) {
                const modal = findModal(match[1]);

                if (modal) {
                    event.preventDefault();
                    openModal(modal);
                }

                return;
            }
        }

        // Clicking the dark overlay closes the modal.
        if (
            event.target.matches &&
            event.target.matches(MODAL_SELECTOR + '.' + OPEN_CLASS)
        ) {
            closeModal(event.target);
        }
    });

    // Escape key closes the open modal.
    document.addEventListener('keydown', function (event) {
        if (event.key !== 'Escape') return;

        const modal = document.querySelector(
            MODAL_SELECTOR + '.' + OPEN_CLASS
        );

        if (modal) closeModal(modal);
    });

    // Initialise after the page has rendered.
    function start() {
        initialiseModals();

        // Support content added after initial page load.
        const observer = new MutationObserver(function () {
            initialiseModals();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
