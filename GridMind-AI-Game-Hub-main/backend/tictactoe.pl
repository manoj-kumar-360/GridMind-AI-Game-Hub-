% -------- WIN CONDITIONS --------
win(Board, P) :-
    member([P,P,P], [
        [B0,B1,B2],[B3,B4,B5],[B6,B7,B8],
        [B0,B3,B6],[B1,B4,B7],[B2,B5,B8],
        [B0,B4,B8],[B2,B4,B6]
    ]),
    Board = [B0,B1,B2,B3,B4,B5,B6,B7,B8].

draw(Board) :- \+ member('_', Board).

% -------- REPLACE --------
replace([_|T], 0, X, [X|T]).
replace([H|T], I, X, [H|R]) :-
    I > 0,
    I1 is I - 1,
    replace(T, I1, X, R).

% -------- BEST MOVE --------
best_move(Board, BestMove) :-
    findall(Index, nth0(Index, Board, '_'), Moves),
    evaluate_moves(Moves, Board, MovesWithScores),
    best(MovesWithScores, BestMove).

evaluate_moves([], _, []).
evaluate_moves([M|Ms], Board, [(M,Score)|Rest]) :-
    replace(Board, M, 'o', NewBoard),
    minimax(NewBoard, 'x', Score),
    evaluate_moves(Ms, Board, Rest).

best([(M,_)], M).
best([(M1,S1),(M2,S2)|Rest], BestMove) :-
    (S1 >= S2 ->
        best([(M1,S1)|Rest], BestMove)
    ;
        best([(M2,S2)|Rest], BestMove)
    ).

% -------- MINIMAX --------

% Terminal states
minimax(Board, _, 1) :- win(Board, 'o'), !.
minimax(Board, _, -1) :- win(Board, 'x'), !.
minimax(Board, _, 0) :- draw(Board), !.

% AI turn (maximize)
minimax(Board, 'o', BestScore) :-
    findall(Score,
        (
            nth0(I, Board, '_'),
            replace(Board, I, 'o', NewBoard),
            minimax(NewBoard, 'x', Score)
        ),
    Scores),
    max_list(Scores, BestScore).

% Player turn (minimize)
minimax(Board, 'x', BestScore) :-
    findall(Score,
        (
            nth0(I, Board, '_'),
            replace(Board, I, 'x', NewBoard),
            minimax(NewBoard, 'o', Score)
        ),
    Scores),
    min_list(Scores, BestScore).

% -------- ENTRY POINT --------
main :-
    read(Board),
    best_move(Board, Move),
    write(Move),
    halt.