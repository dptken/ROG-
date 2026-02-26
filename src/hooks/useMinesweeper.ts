import { useState, useCallback, useEffect, useRef } from 'react';
import { CellData, Difficulty, DIFFICULTY_SETTINGS, GameStatus, GameSettings } from '../types';

export const useMinesweeper = (difficulty: Difficulty) => {
  const [settings, setSettings] = useState<GameSettings>(DIFFICULTY_SETTINGS[difficulty]);
  const [board, setBoard] = useState<CellData[][]>([]);
  const [status, setStatus] = useState<GameStatus>('idle');
  const [timer, setTimer] = useState(0);
  const [minesLeft, setMinesLeft] = useState(settings.mines);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize board
  const initBoard = useCallback(() => {
    const { rows, cols } = settings;
    const newBoard: CellData[][] = [];
    for (let r = 0; r < rows; r++) {
      const row: CellData[] = [];
      for (let c = 0; c < cols; c++) {
        row.push({
          row: r,
          col: c,
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          neighborMines: 0,
        });
      }
      newBoard.push(row);
    }
    setBoard(newBoard);
    setStatus('idle');
    setTimer(0);
    setMinesLeft(settings.mines);
    if (timerRef.current) clearInterval(timerRef.current);
  }, [settings]);

  // Place mines (avoiding the first click)
  const placeMines = useCallback((firstRow: number, firstCol: number, currentBoard: CellData[][]) => {
    const { rows, cols, mines } = settings;
    const newBoard = [...currentBoard.map(row => [...row])];
    let minesPlaced = 0;

    while (minesPlaced < mines) {
      const r = Math.floor(Math.random() * rows);
      const c = Math.floor(Math.random() * cols);

      // Don't place mine on first click or already mined cell
      if ((r === firstRow && c === firstCol) || newBoard[r][c].isMine) continue;

      newBoard[r][c].isMine = true;
      minesPlaced++;
    }

    // Calculate neighbor mines
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (newBoard[r][c].isMine) continue;
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && newBoard[nr][nc].isMine) {
              count++;
            }
          }
        }
        newBoard[r][c].neighborMines = count;
      }
    }
    return newBoard;
  }, [settings]);

  // Reveal cell
  const revealCell = useCallback((r: number, c: number) => {
    if (status === 'won' || status === 'lost' || board[r][c].isFlagged || board[r][c].isRevealed) return;

    let currentBoard = [...board.map(row => [...row])];
    let currentStatus = status;

    // First click: place mines and start timer
    if (status === 'idle') {
      currentBoard = placeMines(r, c, currentBoard);
      currentStatus = 'playing';
      setStatus('playing');
      timerRef.current = setInterval(() => {
        setTimer(t => t + 1);
      }, 1000);
    }

    if (currentBoard[r][c].isMine) {
      // Game Over
      currentBoard[r][c].isRevealed = true;
      setStatus('lost');
      if (timerRef.current) clearInterval(timerRef.current);
      // Reveal all mines
      currentBoard.forEach(row => row.forEach(cell => {
        if (cell.isMine) cell.isRevealed = true;
      }));
    } else {
      // Flood fill reveal
      const queue = [[r, c]];
      currentBoard[r][c].isRevealed = true;

      while (queue.length > 0) {
        const [currR, currC] = queue.shift()!;
        if (currentBoard[currR][currC].neighborMines === 0) {
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = currR + dr;
              const nc = currC + dc;
              if (
                nr >= 0 && nr < settings.rows &&
                nc >= 0 && nc < settings.cols &&
                !currentBoard[nr][nc].isRevealed &&
                !currentBoard[nr][nc].isFlagged
              ) {
                currentBoard[nr][nc].isRevealed = true;
                if (currentBoard[nr][nc].neighborMines === 0) {
                  queue.push([nr, nc]);
                }
              }
            }
          }
        }
      }

      // Check win
      const allNonMinesRevealed = currentBoard.every(row =>
        row.every(cell => cell.isMine || cell.isRevealed)
      );
      if (allNonMinesRevealed) {
        setStatus('won');
        if (timerRef.current) clearInterval(timerRef.current);
      }
    }

    setBoard(currentBoard);
  }, [board, status, settings, placeMines]);

  // Toggle flag
  const toggleFlag = useCallback((r: number, c: number) => {
    if (status !== 'playing' && status !== 'idle') return;
    if (board[r][c].isRevealed) return;

    const newBoard = [...board.map(row => [...row])];
    const isFlagged = !newBoard[r][c].isFlagged;
    newBoard[r][c].isFlagged = isFlagged;
    setBoard(newBoard);
    setMinesLeft(prev => isFlagged ? prev - 1 : prev + 1);
  }, [board, status]);

  // Update settings when difficulty changes
  useEffect(() => {
    setSettings(DIFFICULTY_SETTINGS[difficulty]);
  }, [difficulty]);

  // Re-init board when settings change
  useEffect(() => {
    initBoard();
  }, [settings, initBoard]);

  // Cleanup timer
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return {
    board,
    status,
    timer,
    minesLeft,
    revealCell,
    toggleFlag,
    resetGame: initBoard,
  };
};
