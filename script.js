var board = null;
        var game = new Chess();
        var $status = $('#status');

        var weights = { p: 10, n: 30, b: 30, r: 50, q: 90, k: 900 };

        var pst_pawn = [
            [0,  0,  0,  0,  0,  0,  0,  0],
            [50, 50, 50, 50, 50, 50, 50, 50],
            [10, 10, 20, 30, 30, 20, 10, 10],
            [5,  5, 10, 25, 25, 10,  5,  5],
            [0,  0,  0, 20, 20,  0,  0,  0],
            [5, -5,-10,  0,  0,-10, -5,  5],
            [5, 10, 10,-20,-20, 10, 10,  5],
            [0,  0,  0,  0,  0,  0,  0,  0]
        ];

        function evaluateBoard(game) {
            var totalEval = 0;
            for (var i = 0; i < 8; i++) {
                for (var j = 0; j < 8; j++) {
                    totalEval += getPieceValue(game.board()[i][j], i , j);
                }
            }
            return totalEval;
        }

        function getPieceValue(piece, x, y) {
            if (piece === null) return 0;
            var val = weights[piece.type];
            if (piece.type === 'p') val += pst_pawn[x][y];
            
            return piece.color === 'w' ? val : -val;
        }

        function minimax(depth, game, alpha, beta, isMaximizing) {
            if (depth === 0) return -evaluateBoard(game);

            var moves = game.moves();
            if (isMaximizing) {
                var bestEval = -9999;
                for (var i = 0; i < moves.length; i++) {
                    game.move(moves[i]);
                    bestEval = Math.max(bestEval, minimax(depth - 1, game, alpha, beta, !isMaximizing));
                    game.undo();
                    alpha = Math.max(alpha, bestEval);
                    if (beta <= alpha) return bestEval;
                }
                return bestEval;
            } else {
                var bestEval = 9999;
                for (var i = 0; i < moves.length; i++) {
                    game.move(moves[i]);
                    bestEval = Math.min(bestEval, minimax(depth - 1, game, alpha, beta, !isMaximizing));
                    game.undo();
                    beta = Math.min(beta, bestEval);
                    if (beta <= alpha) return bestEval;
                }
                return bestEval;
            }
        }

        function makeBestMove() {
            var depth = parseInt($('#difficulty').val());
            var moves = game.moves();
            var bestMove = null;
            var bestValue = -9999;

            for (var i = 0; i < moves.length; i++) {
                game.move(moves[i]);
                var boardValue = minimax(depth - 1, game, -10000, 10000, false);
                game.undo();
                if (boardValue > bestValue) {
                    bestValue = boardValue;
                    bestMove = moves[i];
                }
            }
            game.move(bestMove);
            board.position(game.fen());
            updateStatus();
        }

        function onDragStart(source, piece, position, orientation) {
            if (game.game_over()) return false;
            if (piece.search(/^b/) !== -1) return false; // Player hanya putih
        }

        function removeGreySquares () {
            $('#myBoard .square-55d63').css('background', '')
        }
        
        function greySquare (square) {
            var $square = $('#myBoard .square-' + square)
            
            var background = 'img/background.jpg';
            if ($square.hasClass('black-3c85d')) {
            background = 'img/background.jpg';
            }
            $square.css('background', background);
        }
        
        function onDrop (source, target) {
            var move = game.move({ from: source, to: target, promotion: 'q' });
            if (move === null) return 'snapback';
        
            removeGreySquares();
            greySquare(source);
            greySquare(target);
        
            updateStatus();
            window.setTimeout(makeBestMove, 250);
        }

        function updateStatus() {
            var status = '';
            var moveColor = (game.turn() === 'b') ? 'Black (Bot)' : 'White (You)';

            if (game.in_checkmate()) status = 'Game Over, ' + moveColor + ' Checkmate.';
            else if (game.in_draw()) status = 'Game Draw.';
            else {
                status = 'Turn: ' + moveColor;
                if (game.in_check()) status += ' (Check!)';
            }
            $status.html(status);
        }

        function resetGame() {
            game.reset();
            board.start();
            updateStatus();
        }

        board = Chessboard('myBoard', {
            draggable: true,
            position: 'start',
            pieceTheme: 'img/{piece}.png', 
            onDragStart: onDragStart,
            onDrop: onDrop,
            onSnapEnd: function() { board.position(game.fen()) }
        });
        updateStatus();