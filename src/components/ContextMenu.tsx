import React from 'react';
import { useEditorStore } from '../store/useEditorStore';
import { exportNode } from '../utils/export';

export const ContextMenu: React.FC = () => {
  const {
    contextMenu,
    setContextMenu,
    selectedIds,
    nodes,
    copySelected,
    pasteClipboard,
    duplicateSelected,
    deleteSelected,
    groupSelected,
    ungroupSelected,
    frameSelection,
    createComponentFromSelected,
    createBooleanOp,
    toggleReadyForDev,
    bringForward,
    sendBackward,
    toggleLock,
    toggleVisibility,
    toggleAutoLayout,
    fitToScreen,
  } = useEditorStore();

  if (!contextMenu) return null;

  const close = () => setContextMenu(null);
  const single = selectedIds.length === 1 ? nodes[selectedIds[0]] : null;

  const item = (label: string, shortcut: string, onClick: () => void, disabled = false) => (
    <button
      disabled={disabled}
      onClick={() => {
        onClick();
        close();
      }}
      className={`w-full flex items-center justify-between px-3 py-1.5 text-[11px] ${
        disabled
          ? 'opacity-40 cursor-not-allowed'
          : 'hover:bg-[#0D99FF] hover:text-white'
      }`}
    >
      <span>{label}</span>
      {shortcut && <span className="opacity-60 text-[10px] ml-4">{shortcut}</span>}
    </button>
  );

  return (
    <div className="fixed inset-0 z-50" onClick={close} onContextMenu={(e) => { e.preventDefault(); close(); }}>
      <div
        className="figma-popover fixed w-52 py-1.5 border border-[var(--border-panel)]"
        style={{
          left: Math.min(window.innerWidth - 220, contextMenu.x),
          top: Math.min(window.innerHeight - 340, contextMenu.y),
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {selectedIds.length > 0 ? (
          <>
            {item('Copy', '⌘C', copySelected)}
            {item('Paste here', '⌘V', pasteClipboard)}
            {item('Duplicate', '⌘D', duplicateSelected)}
            <div className="my-1 border-t border-[var(--border-subtle)]" />
            {item('Group selection', '⌘G', groupSelected, selectedIds.length < 2)}
            {item('Ungroup', '⇧⌘G', ungroupSelected, single?.type !== 'group')}
            {item('Frame selection', '⌥⌘G', frameSelection)}
            {item('Create component', '⌥⌘K', createComponentFromSelected, selectedIds.length !== 1)}
            {single && (single.type === 'frame' || single.type === 'component') &&
              item(single.autoLayout?.enabled ? 'Remove Auto Layout' : 'Add Auto Layout', '⇧A', () => toggleAutoLayout(single.id))}
            {single && (single.type === 'frame' || single.type === 'section') &&
              item(single.readyForDev ? 'Unmark Ready for dev' : 'Mark Ready for dev', '', () => toggleReadyForDev(single.id))}
            {selectedIds.length >= 2 && (
              <>
                {item('Union selection', '⌥⇧U', () => createBooleanOp('union'))}
                {item('Subtract selection', '', () => createBooleanOp('subtract'))}
                {item('Intersect selection', '', () => createBooleanOp('intersect'))}
                {item('Exclude selection', '', () => createBooleanOp('exclude'))}
              </>
            )}
            <div className="my-1 border-t border-[var(--border-subtle)]" />
            {item('Bring forward', ']', bringForward)}
            {item('Send backward', '[', sendBackward)}
            {single && item(single.locked ? 'Unlock' : 'Lock', '', () => toggleLock(single.id))}
            {single && item(single.visible ? 'Hide' : 'Show', '', () => toggleVisibility(single.id))}
            {single && item('Export PNG @2x', '', () => exportNode(single.id, nodes, 'png', 2))}
            <div className="my-1 border-t border-[var(--border-subtle)]" />
            {item('Delete', 'Del', deleteSelected)}
          </>
        ) : (
          <>
            {item('Paste here', '⌘V', pasteClipboard)}
            {item('Zoom to fit', '⇧1', fitToScreen)}
          </>
        )}
      </div>
    </div>
  );
};
