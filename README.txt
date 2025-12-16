
## Customization

### Changing Colors
You can customize the color scheme by editing the CSS variables in the `:root` selector in `style.css`.

### Adding Default Tasks
Edit the default checklist items in `index.html` (look for the checklist items with ids task1, task2, etc.)

### Changing Fonts
Replace the Google Fonts link in `index.html` with your preferred fonts.

## How the App Works

1. **Creating an entry**: Type your thoughts in the text area, add optional title and checklist items, then click "Save Entry"
2. **Viewing entries**: Your entries will appear in the main area, organized by your selected filter
3. **Filtering entries**: Use the buttons in the sidebar to filter by time period
4. **Viewing an entry**: Click on any entry card to open it in a modal for full reading
5. **Dark/Light mode**: Use the toggle switch in the top right to change themes

## Browser Compatibility

This app works on all modern browsers (Chrome, Firefox, Safari, Edge) that support:
- LocalStorage API
- CSS Grid and Flexbox
- CSS Custom Properties (variables)

## Data Storage

All journal entries are stored locally in your browser using localStorage. This means:
- Your data stays on your device
- No account or login required
- Data persists between sessions
- To back up your data, you can export from browser dev tools (Application > Local Storage)

## License

This project is open source and available for personal use.

---

Enjoy journaling! 📖✨