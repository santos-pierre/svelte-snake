# The server runs the game

Browsers send only directions, and the Node server computes every move, crash, apple and point. This
prevents fake scores and gives power-ups one place to live. The cost is that players feel their network
delay, which is acceptable at 8 moves per second between friends.
