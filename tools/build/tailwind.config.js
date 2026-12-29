const path = require('path');
const root = path.join(__dirname, '../..');

module.exports = {
    content: [path.join(root, 'index.html'), path.join(root, 'src/**/*.{js,jsx}')],
    // Class names put together at runtime, which the scan of the source can't see
    // (SyncStatusIndicator in src/components/common/AccessControlUI.jsx).
    safelist: ['green', 'amber', 'blue', 'red', 'gray'].map((c) => `border-${c}-600/20`),
    theme: {
        extend: {
            colors: {
                'ancient-purple': '#5d4e6d',
                'stone': '#8b7d6b',
                'patina': '#6b8e7f',
                'ochre': '#b8956a',
                'rust': '#a0674f',
            }
        }
    }
};
