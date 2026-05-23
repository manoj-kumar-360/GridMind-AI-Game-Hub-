% Connect Four AI for a 6x7 board
% Board is represented as a list of 6 rows, each row is a list of 7 cells: x, o, or _
% Input is provided via stdin through main/0 and output is a single 0-based column index.

:- set_prolog_flag(verbose, silent).
:- use_module(library(lists)).
:- use_module(library(apply)).

main :-
    read(Board),
    (best_move(Board, Move) -> 
        write(Move), nl
    ;   
        % In case no valid moves exist (full board), fail gracefully.
        % swipl will exit, and Node.js will receive empty output and return { move: null }
        halt(1)
    ).

% -----------------------------------------------------------------------------
% Move Selection Logic
% -----------------------------------------------------------------------------
% Priority: 
% 1. Win move: If AI ('o') can win, take it.
% 2. Block move: If Player ('x') is about to win, block it.
% 3. Valid move: Otherwise, pick a valid move preferring the center columns.
% -----------------------------------------------------------------------------
best_move(Board, Move) :-
    valid_columns(Board, ValidCols),
    (   win_move(Board, ValidCols, o, Move) -> true  
    ;   win_move(Board, ValidCols, x, Move) -> true  
    ;   center_prefer_move(ValidCols, Move)          
    ).

% Find a move that results in a win for the given Player
win_move(Board, ValidCols, Player, Move) :-
    member(Move, ValidCols),
    try_move(Board, Move, Player, NewBoard),
    winning_board(NewBoard, Player),
    !. % Cut to take the first winning/blocking move found

% Prefer center columns: 3 is center, then 2/4, then 1/5, then 0/6
center_prefer_move(ValidCols, Move) :-
    member(Move, [3, 2, 4, 1, 5, 0, 6]),
    member(Move, ValidCols),
    !. % Cut to take the first valid move from the preferred list

% -----------------------------------------------------------------------------
% Valid Move and Gravity Logic
% -----------------------------------------------------------------------------
valid_columns(Board, Columns) :-
    findall(Col, (between(0,6,Col), column_open(Board, Col)), Columns).

% A column is open if the top row (index 0) has an empty cell '_'
column_open(Board, Col) :-
    nth0(0, Board, Row),     
    nth0(Col, Row, Cell),
    Cell = '_'.

% Simulate dropping a piece. Reverses board to search bottom-up.
try_move(Board, Col, Player, NewBoard) :-
    reverse(Board, RevBoard), 
    drop_in_column(RevBoard, Col, Player, RevNew),
    reverse(RevNew, NewBoard).

% Drop piece in the first available slot in the reversed board (bottom-up)
drop_in_column([Row|Rest], Col, Player, [NewRow|Rest]) :-
    nth0(Col, Row, Cell),
    Cell = '_',
    replace_at_index(Row, Col, Player, NewRow), !.
drop_in_column([Row|Rest], Col, Player, [Row|NewRest]) :-
    drop_in_column(Rest, Col, Player, NewRest).

replace_at_index([_|T], 0, Val, [Val|T]).
replace_at_index([H|T], Index, Val, [H|R]) :-
    Index > 0,
    Next is Index - 1,
    replace_at_index(T, Next, Val, R).

% -----------------------------------------------------------------------------
% Win Detection Logic
% -----------------------------------------------------------------------------
% Checks for 4-in-a-row in any direction. Works symmetrically for both players.
winning_board(Board, Player) :-
    (horizontal_win(Board, Player)
    ; vertical_win(Board, Player)
    ; diag_down_win(Board, Player)
    ; diag_up_win(Board, Player)).

horizontal_win(Board, Player) :-
    member(Row, Board),
    consecutive_four(Row, Player).

vertical_win(Board, Player) :-
    transpose(Board, Columns),
    member(Col, Columns),
    consecutive_four(Col, Player).

% Extracts top-left to bottom-right diagonals and checks for 4 consecutive pieces
diag_down_win(Board, Player) :-
    between(0,2,Row), between(0,3,Col),
    diagonal_down(Board, Row, Col, Diag),
    consecutive_four(Diag, Player).

% Extracts bottom-left to top-right diagonals and checks for 4 consecutive pieces
diag_up_win(Board, Player) :-
    between(3,5,Row), between(0,3,Col),
    diagonal_up(Board, Row, Col, Diag),
    consecutive_four(Diag, Player).

% Helper: Transpose matrix (Rows to Columns)
transpose([[]|_], []) :- !.
transpose(Matrix, [Row|Rows]) :-
    maplist(list_head_tail, Matrix, Row, Rest),
    transpose(Rest, Rows).

list_head_tail([H|T], H, T).

% Extracts a 4-length diagonal (top-left to bottom-right)
diagonal_down(Board, Row, Col, [A,B,C,D]) :-
    nth0(Row, Board, R1), nth0(Col, R1, A),
    NextRow1 is Row + 1, NextCol1 is Col + 1,
    nth0(NextRow1, Board, R2), nth0(NextCol1, R2, B),
    NextRow2 is Row + 2, NextCol2 is Col + 2,
    nth0(NextRow2, Board, R3), nth0(NextCol2, R3, C),
    NextRow3 is Row + 3, NextCol3 is Col + 3,
    nth0(NextRow3, Board, R4), nth0(NextCol3, R4, D).

% Extracts a 4-length diagonal (bottom-left to top-right)
diagonal_up(Board, Row, Col, [A,B,C,D]) :-
    nth0(Row, Board, R1), nth0(Col, R1, A),
    PrevRow1 is Row - 1, NextCol1 is Col + 1,
    nth0(PrevRow1, Board, R2), nth0(NextCol1, R2, B),
    PrevRow2 is Row - 2, NextCol2 is Col + 2,
    nth0(PrevRow2, Board, R3), nth0(NextCol2, R3, C),
    PrevRow3 is Row - 3, NextCol3 is Col + 3,
    nth0(PrevRow3, Board, R4), nth0(NextCol3, R4, D).

% Checks if there are 4 consecutive Player pieces in a given segment
consecutive_four(List, Player) :-
    append(_, Segment, List),
    length(Segment, 4),
    maplist(=(Player), Segment).
