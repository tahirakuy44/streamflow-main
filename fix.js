const fs = require('fs');
let content = fs.readFileSync('views/gallery.ejs', 'utf-8');

// Remove hidden from all checkboxes
content = content.replace(/hidden selection-checkbox/g, 'selection-checkbox');

// Update Select Button to Select All
content = content.replace(/id="selectModeBtn" onclick="toggleSelectMode\(\)"/g, 'id="selectAllBtn" onclick="toggleSelectAll()"');
content = content.replace(/<span class="hidden sm:inline">Select<\/span>/g, '<span class="hidden sm:inline" id="selectAllText">Select All</span>');

// Replace JS logic for toggleSelectMode
const oldLogic = `let isSelectMode = false;
let selectedItems = { videos: new Set(), folders: new Set() };

window.toggleSelectMode = function() {
  isSelectMode = !isSelectMode;
  const selectModeBtn = document.getElementById('selectModeBtn');
  const checkboxes = document.querySelectorAll('.selection-checkbox');
  const bulkActionBar = document.getElementById('bulkActionBar');
  
  if (isSelectMode) {
    selectModeBtn.classList.add('bg-primary', 'border-primary');
    selectModeBtn.classList.remove('bg-dark-700', 'border-gray-600');
    checkboxes.forEach(cb => cb.classList.remove('hidden'));
  } else {
    selectModeBtn.classList.remove('bg-primary', 'border-primary');
    selectModeBtn.classList.add('bg-dark-700', 'border-gray-600');
    checkboxes.forEach(cb => cb.classList.add('hidden'));
    
    // Clear selection
    selectedItems.videos.clear();
    selectedItems.folders.clear();
    updateCheckboxesUI();
    updateBulkActionBar();
  }
};

window.toggleSelection = function(id, type) {
  if (!isSelectMode) return;
  const set = type === 'folder' ? selectedItems.folders : selectedItems.videos;
  if (set.has(id)) {
    set.delete(id);
  } else {
    set.add(id);
  }
  updateCheckboxesUI();
  updateBulkActionBar();
};`;

const newLogic = `let isSelectMode = true; // Always in select mode
let selectedItems = { videos: new Set(), folders: new Set() };
let isAllSelected = false;

window.toggleSelectAll = function() {
  isAllSelected = !isAllSelected;
  const selectAllText = document.getElementById('selectAllText');
  const selectAllBtn = document.getElementById('selectAllBtn');
  
  if (isAllSelected) {
    selectAllText.textContent = 'Deselect All';
    selectAllBtn.classList.add('bg-primary', 'border-primary');
    selectAllBtn.classList.remove('bg-dark-700', 'border-gray-600');
    
    // Select all items currently in state
    galleryFoldersState.forEach(f => selectedItems.folders.add(f.id.toString()));
    galleryVideosState.forEach(v => selectedItems.videos.add(v.id.toString()));
  } else {
    selectAllText.textContent = 'Select All';
    selectAllBtn.classList.remove('bg-primary', 'border-primary');
    selectAllBtn.classList.add('bg-dark-700', 'border-gray-600');
    
    // Deselect all
    selectedItems.folders.clear();
    selectedItems.videos.clear();
  }
  
  updateCheckboxesUI();
  updateBulkActionBar();
};

window.toggleSelection = function(id, type) {
  const set = type === 'folder' ? selectedItems.folders : selectedItems.videos;
  id = id.toString();
  if (set.has(id)) {
    set.delete(id);
    if (isAllSelected) {
      isAllSelected = false;
      document.getElementById('selectAllText').textContent = 'Select All';
      const selectAllBtn = document.getElementById('selectAllBtn');
      selectAllBtn.classList.remove('bg-primary', 'border-primary');
      selectAllBtn.classList.add('bg-dark-700', 'border-gray-600');
    }
  } else {
    set.add(id);
  }
  updateCheckboxesUI();
  updateBulkActionBar();
};`;

content = content.replace(oldLogic, newLogic);
fs.writeFileSync('views/gallery.ejs', content);
