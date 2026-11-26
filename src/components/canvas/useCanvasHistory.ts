import { useState, useCallback, useRef } from 'react';

export interface CanvasCommand {
  description: string;
  undo: () => Promise<void> | void;
  redo: () => Promise<void> | void;
}

const MAX_HISTORY = 50;

export function useCanvasHistory() {
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const undoStackRef = useRef<CanvasCommand[]>([]);
  const redoStackRef = useRef<CanvasCommand[]>([]);

  const updateState = useCallback(() => {
    setCanUndo(undoStackRef.current.length > 0);
    setCanRedo(redoStackRef.current.length > 0);
  }, []);

  const pushCommand = useCallback((command: CanvasCommand) => {
    undoStackRef.current.push(command);
    if (undoStackRef.current.length > MAX_HISTORY) {
      undoStackRef.current.shift();
    }
    // Any new action clears the redo stack
    redoStackRef.current = [];
    updateState();
  }, [updateState]);

  const undo = useCallback(async () => {
    const cmd = undoStackRef.current.pop();
    if (!cmd) return;

    try {
      await cmd.undo();
      redoStackRef.current.push(cmd);
    } catch (err) {
      console.error('Failed to execute undo command:', err);
    }
    updateState();
  }, [updateState]);

  const redo = useCallback(async () => {
    const cmd = redoStackRef.current.pop();
    if (!cmd) return;

    try {
      await cmd.redo();
      undoStackRef.current.push(cmd);
    } catch (err) {
      console.error('Failed to execute redo command:', err);
    }
    updateState();
  }, [updateState]);

  const clear = useCallback(() => {
    undoStackRef.current = [];
    redoStackRef.current = [];
    updateState();
  }, [updateState]);

  return {
    canUndo,
    canRedo,
    pushCommand,
    undo,
    redo,
    clear,
  };
}
