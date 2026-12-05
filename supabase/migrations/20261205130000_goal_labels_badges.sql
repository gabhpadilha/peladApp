-- Objetivos do mês: "carta de prêmio" virou "insígnia" (2026-12-05, os prêmios individuais agora são insígnias).
update public.goal_options set label = 'Ganhar 1 insígnia' where key = 'line_medium_prizes1';
update public.goal_options set label = 'Ganhar 2 insígnias' where key = 'line_hard_prizes2';
