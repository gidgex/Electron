"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildMenu = buildMenu;
const electron_1 = require("electron");
function buildMenu(win) {
    const send = (action) => win.webContents.send('menu-action', action);
    const template = [
        {
            label: 'File',
            submenu: [
                { label: 'New', accelerator: 'CmdOrCtrl+N', click: () => send('new') },
                { label: 'Open...', accelerator: 'CmdOrCtrl+O', click: () => send('open') },
                { type: 'separator' },
                { label: 'Save', accelerator: 'CmdOrCtrl+S', click: () => send('save') },
                { label: 'Save As...', accelerator: 'CmdOrCtrl+Shift+S', click: () => send('save-as') },
                { type: 'separator' },
                { label: 'Export as PDF', click: () => send('export-pdf') },
                { label: 'Export as HTML', click: () => send('export-html') },
                { type: 'separator' },
                { label: 'Print...', accelerator: 'CmdOrCtrl+P', click: () => send('print') },
                { type: 'separator' },
                { label: 'Settings', click: () => send('settings') },
                { type: 'separator' },
                { role: 'quit' },
            ],
        },
        {
            label: 'Edit',
            submenu: [
                { label: 'Undo', accelerator: 'CmdOrCtrl+Z', click: () => send('undo') },
                { label: 'Redo', accelerator: 'CmdOrCtrl+Y', click: () => send('redo') },
                { type: 'separator' },
                { role: 'cut' },
                { role: 'copy' },
                { role: 'paste' },
                { role: 'selectAll' },
                { type: 'separator' },
                { label: 'Find & Replace', accelerator: 'CmdOrCtrl+H', click: () => send('find-replace') },
            ],
        },
        {
            label: 'Insert',
            submenu: [
                { label: 'Image...', click: () => send('insert-image') },
                { label: 'Table...', click: () => send('insert-table') },
                { label: 'Horizontal Rule', click: () => send('insert-hr') },
                { label: 'Code Block', click: () => send('insert-code') },
                { label: 'Math Equation', click: () => send('insert-math') },
                { type: 'separator' },
                { label: 'Page Break', click: () => send('insert-page-break') },
                { label: 'Table of Contents', click: () => send('insert-toc') },
            ],
        },
        {
            label: 'Format',
            submenu: [
                { label: 'Bold', accelerator: 'CmdOrCtrl+B', click: () => send('bold') },
                { label: 'Italic', accelerator: 'CmdOrCtrl+I', click: () => send('italic') },
                { label: 'Underline', accelerator: 'CmdOrCtrl+U', click: () => send('underline') },
                { label: 'Strikethrough', click: () => send('strike') },
                { type: 'separator' },
                { label: 'Superscript', click: () => send('superscript') },
                { label: 'Subscript', click: () => send('subscript') },
                { type: 'separator' },
                { label: 'Clear Formatting', click: () => send('clear-format') },
            ],
        },
        {
            label: 'View',
            submenu: [
                { label: 'Zoom In', accelerator: 'CmdOrCtrl+=', click: () => send('zoom-in') },
                { label: 'Zoom Out', accelerator: 'CmdOrCtrl+-', click: () => send('zoom-out') },
                { label: 'Reset Zoom', accelerator: 'CmdOrCtrl+0', click: () => send('zoom-reset') },
                { type: 'separator' },
                { label: 'Toggle Sidebar', accelerator: 'CmdOrCtrl+\\', click: () => send('toggle-sidebar') },
                { label: 'Toggle Dark Document', click: () => send('toggle-dark-doc') },
                { type: 'separator' },
                { label: 'Print Preview', click: () => send('print-preview') },
                { type: 'separator' },
                { role: 'toggleDevTools' },
            ],
        },
        {
            label: 'Help',
            submenu: [
                { label: 'About WProc', click: () => send('about') },
                { label: 'Keyboard Shortcuts', click: () => send('shortcuts') },
            ],
        },
    ];
    return electron_1.Menu.buildFromTemplate(template);
}
