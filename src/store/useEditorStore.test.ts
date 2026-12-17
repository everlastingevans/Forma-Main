import test from 'node:test';
import assert from 'node:assert/strict';
import { useEditorStore } from './useEditorStore';
import type { PageNode } from '../types/document';

test('useEditorStore supports insert, update, move, delete, and undo/redo', () => {
  useEditorStore.getState().resetToSeed();
  const initialCount = Object.keys(useEditorStore.getState().nodes).length;

  const newButton: PageNode = {
    id: 'test_btn_1',
    type: 'Button',
    props: {
      label: 'Test CTA',
      href: '/test',
      variant: 'primary',
      openInNewTab: false,
    },
    styles: { base: { borderRadius: '8px' } },
  };

  useEditorStore.getState().insertNode('cnt_hero_actions', newButton, 0);
  let state = useEditorStore.getState();
  assert.equal(Object.keys(state.nodes).length, initialCount + 1);
  assert.equal(state.selectedNodeId, 'test_btn_1');

  const parent = state.nodes['cnt_hero_actions'];
  assert.ok(parent && parent.type === 'Container');
  assert.equal(parent.children[0], 'test_btn_1');

  // Update props & responsive style
  useEditorStore.getState().updateNodeProps('test_btn_1', { label: 'Updated CTA' });
  useEditorStore.getState().updateNodeStyle('test_btn_1', 'mobile', { width: '100%' });

  state = useEditorStore.getState();
  const btnNode = state.nodes['test_btn_1'];
  assert.ok(btnNode && btnNode.type === 'Button');
  assert.equal(btnNode.props.label, 'Updated CTA');
  assert.equal(btnNode.styles.mobile?.width, '100%');

  // Undo style update
  useEditorStore.getState().undo();
  state = useEditorStore.getState();
  assert.equal(state.nodes['test_btn_1']?.styles.mobile?.width, undefined);

  // Redo style update
  useEditorStore.getState().redo();
  state = useEditorStore.getState();
  assert.equal(state.nodes['test_btn_1']?.styles.mobile?.width, '100%');

  // Move node within container
  useEditorStore.getState().moveNode('test_btn_1', 'cnt_hero_actions', 2);
  state = useEditorStore.getState();
  const movedParent = state.nodes['cnt_hero_actions'];
  assert.ok(movedParent && movedParent.type === 'Container');
  assert.equal(movedParent.children[2], 'test_btn_1');

  // Delete node
  useEditorStore.getState().deleteNode('test_btn_1');
  state = useEditorStore.getState();
  assert.equal(state.nodes['test_btn_1'], undefined);
  assert.equal(Object.keys(state.nodes).length, initialCount);

  // Undo delete restores node
  useEditorStore.getState().undo();
  state = useEditorStore.getState();
  assert.ok(state.nodes['test_btn_1']);
});

test('useEditorStore prevents moving a container into its own descendant', () => {
  useEditorStore.getState().resetToSeed();
  const before = useEditorStore.getState().nodes['sec_hero'];
  assert.ok(before);
  useEditorStore.getState().moveNode('sec_hero', 'cnt_hero_grid', 0);
  const after = useEditorStore.getState().nodes['sec_hero'];
  assert.equal(after?.parentId, 'root_page');
});
