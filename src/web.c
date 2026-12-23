#include "game.h"
static Game g;
static int chain_drill;
void init(int mode, int level, int score) {
    chain_drill=0;
    game_init(&g, (GameMode)(mode & 3), level, score);
    g.deathmatch = (mode & 4) != 0;
    g.retry_narrow = (mode & 8) != 0;
    g.health[0] = g.health[1] = 100;
}
void set_style(int id){g.cpu_style=(id>=0&&id<=5)?id:0;}
void practice(int x, int level, int drill, int feed_x, int feed_velocity) {
    game_init(&g, GAME_MODE_LINK, 3, 20);
    g.rally_state = RALLY_ACTIVE;
    g.players[0].x = x;
    g.players[1].x = WORLD_WIDTH - PLAYER_HALF_LENGTH;
    g.ball.x = g.ball.previous_x = x;
    g.ball.y = g.ball.previous_y = 42;
    g.ball.x_velocity = 0;
    g.ball.y_velocity = level;
    g.solo_practice = drill == 2 || drill == 3;
    if (drill == 3 && feed_x > 0) {
        g.ball.x = g.ball.previous_x = feed_x;
        g.ball.x_velocity = feed_velocity;
    }
    chain_drill = drill == 5;
    if (drill == 5) {
        g.players[1].x = WORLD_WIDTH - x;
        g.charge[0] = g.charge[1] = 10;
        if(feed_x) g.ball.x = g.ball.previous_x = WORLD_WIDTH - x;
    }
    if (drill == 0) {
        g.toss_practice = 1;
        g.players[1].x = WORLD_WIDTH - x;
        g.ball.x = g.ball.previous_x = feed_x > 0 ? feed_x : x + 18;
        g.ball.y = g.ball.previous_y = feed_x > 0 ? level : 86;
        g.ball.x_velocity = feed_x > 0 ? feed_velocity : -1;
        g.ball.y_velocity = 0;
    } else if (drill == 2) {
        static const int positions[] = {365, 386, 404};
        static const int heights[][3] = {
            {43, 100, 12}, {47, 96, 13}, {63, 141, 15}, {67, 137, 19},
            {82, 98, 28}, {85, 94, 32}, {96, 137, 49}
        };
        static const int lift[] = {1, -12, 4};
        static const int pace[] = {11, 10, 15};
        if (level < 0) level = 0;
        if (level > 6) level = 6;
        const int variant = feed_x >= 0 && feed_x < 3 ? feed_x : 0;
        g.ball.x = g.ball.previous_x = positions[variant];
        g.ball.y = g.ball.previous_y = heights[level][variant];
        g.ball.x_velocity = -pace[variant] - level / 2;
        g.ball.y_velocity = lift[variant];
        if (variant == 2) g.ball.power_effect_ticks = 52;
    }
}
static unsigned demo_cycle;
void demo(int level) {
    game_init(&g,GAME_MODE_CPU_DEMO,level,15);
    /* An attract presentation starts during a rally; match init stays at zero. */
    int owner=level==1?((demo_cycle++)&1):1;
    g.charge[owner]=6;g.charge[owner^1]=2;
}
void team(int side,int kind,int member){game_set_team(&g,side,kind,member);}
static PlayerInput input(int b) {
    PlayerInput p = {0,0,0};
    p.x_direction = ((b & 2) != 0) - ((b & 1) != 0);
    p.y_direction = (b & 4) ? -1 : ((b & 8) ? 1 : 0);
    p.action_pressed = (b & 16) != 0;
    p.toss_direction = ((b & 64) != 0) - ((b & 32) != 0);
    return p;
}
void game_setup_counter_practice(Game* game, int receiver_x);
int game_super_in_flight(const Game* game);
void counter_practice(int receiver_x) { game_setup_counter_practice(&g, receiver_x); }
int counter_probe(int mask) {
    int side=g.super_target;
    if (!game_super_in_flight(&g)) return -1;
    Game trial = g;
    PlayerInput motion = input(mask & ~16);
    for (int ticks = 0; ticks < 24; ++ticks) {
        Game attempt = trial;
        PlayerInput attack = motion;
        attack.action_pressed = 1;
        game_tick(&attempt,side?(PlayerInput){0}:attack,side?attack:(PlayerInput){0});
        if (attempt.counter_serial != trial.counter_serial) return ticks;
        game_tick(&trial,side?(PlayerInput){0}:motion,side?motion:(PlayerInput){0});
        if (!game_super_in_flight(&trial)) break;
    }
    return -1;
}

int receive_probe(int mask, int kind) {
    Game trial = g;
    const PlayerInput motion = input(mask & ~16);
    for (int tick = 0; tick < 8 && trial.rally_state == RALLY_ACTIVE; ++tick) {
        Game attempt = trial;
        PlayerInput action = motion;
        action.action_pressed = 1;
        for (int elapsed = 0; elapsed < 14 && attempt.rally_state == RALLY_ACTIVE; ++elapsed) {
            game_tick(&attempt, action, (PlayerInput){0});
            if (attempt.contacts[0] != trial.contacts[0]) {
                if (attempt.contact_kind[0] == kind) return tick;
                break;
            }
            action.action_pressed = 0;
        }
        game_tick(&trial, motion, (PlayerInput){0});
        if (trial.contacts[0] != g.contacts[0]) break;
    }
    return -1;
}

static int shot_path[90];
static int shot_path_count;

int shot_path_sample(int index) {
    return index >= 0 && index < shot_path_count ? shot_path[index] : -1;
}

int shot_target_probe(int mask, int target, int radius, int vertical) {
    Game trial = g;
    PlayerInput action = input(mask | 16);
    int hit = 0;
    shot_path_count = 0;
    for (int tick = 0; tick < 90 && trial.rally_state == RALLY_ACTIVE; ++tick) {
        game_tick(&trial, action, (PlayerInput){0});
        action.action_pressed = 0;
        if (trial.contacts[0] != g.contacts[0] && !hit) {
            if (trial.contact_kind[0] != 3 ||
                (vertical != 127 && trial.ball.y_velocity != vertical)) return 0;
            hit = 1;
        }
        if (hit && trial.ball.x > WORLD_HALF_WIDTH && trial.rally_state == RALLY_ACTIVE)
            shot_path[shot_path_count++] = trial.ball.x + trial.ball.y * 512;
    }
    int error = trial.ball.x - target;
    return hit && trial.rally_state != RALLY_ACTIVE && trial.ball.x > WORLD_HALF_WIDTH &&
           error >= -radius && error <= radius;
}

void release_practice_return(void) {
    if (!g.counter_serial || g.super_owner != 0 || !game_super_in_flight(&g)) return;
    g.super_phase = 0;
    g.solo_practice = 1;
    g.ball.x_velocity = 19;
    g.ball.y_velocity = -12;
    g.ball.power_effect_ticks = 32;
}

void equip(unsigned mask){g.skills=mask|16;if(g.cpu_level>2)return;g.players[1].ai_mistake=0;g.players[1].ai_target_error=0;g.players[1].ai_reaction_ticks=0;}
void fuel(int amount){g.charge[0]=g.charge[0]+amount>10?10:g.charge[0]+amount;}
void step(int a, int b) {
    g.lit=0;
    if(g.toss_practice) g.toss_practice = (a & 128) ? 2 : 1;
    g.roulette[0] = ((a >> 8) & 15) | ((a >> 14) & 112);
    g.roulette[1] = ((b >> 8) & 15) | ((b >> 14) & 112);
    if((a & 4096) && g.scores[1]) --g.scores[1];
    if((b & 4096) && g.scores[0]) --g.scores[0];
    if(a & 8192) g.charge[0] = 10;
    if(b & 8192) g.charge[1] = 10;
    if(g.rally_state == RALLY_GAME_START) {
        if((a & 4194304) && g.match_win_score > 5 && !g.deathmatch) g.scores[0] = 5;
        else if(a & 16384) g.scores[0] = 2;
        if(a & 32768) g.charge[0] = 10;
    }
    if(g.deathmatch) {
        if(a & 65536) g.health[0] = g.health[0] >= 80 ? 100 : g.health[0] + 20;
        if(b & 65536) g.health[1] = g.health[1] >= 80 ? 100 : g.health[1] + 20;
        if(a & 131072) g.charge[0] = 10;
        if(b & 131072) g.charge[1] = 10;
    }
    if(g.mode == GAME_MODE_LINK && !g.deathmatch && g.rally_state != RALLY_MATCH_OVER) {
        const int recipient = (a & 2097152) ? 1 : (b & 2097152) ? 0 : -1;
        if(recipient >= 0 && ++g.scores[recipient] >= g.match_win_score) {
            g.point_winner = recipient;
            g.rally_state = RALLY_MATCH_OVER;
            g.super_phase = 0;
            g.state_ticks = 0;
            g.players[recipient].state = PLAYER_WINNER;
            g.players[recipient ^ 1].state = PLAYER_LOSER;
            return;
        }
    }
    if(g.super_phase==1)g.gold_drop=!!((g.super_owner?b:a)&8388608);
    game_tick(&g,input(a),input(b));
    if (chain_drill && (a & b & 8192)) g.charge[0] = g.charge[1] = 10;
}
int get(int f, int s) {
    s &= 1;
    switch(f) {
    case 90:return g.lit;case 91:return g.direction;case 92:return g.point_winner;
    case 0:return g.players[s].x; case 1:return g.players[s].y;
    case 2:return g.players[s].state; case 3:return g.ball.x;
    case 4:return g.ball.y; case 5:return g.scores[s];
    case 6:return g.rally_state; case 7:return g.charge[s];
    case 8:return g.super_armed[s]; case 9:return g.super_ticks;
    case 10:return game_match_winner(&g); case 11:return g.state_ticks;
    case 12:return g.ball.power_effect_ticks; case 13:return game_state_checksum(&g);
    case 14:return g.contacts[s]; case 15:return g.upper_hits[s];
    case 16:return g.supers_used[s];
    case 17:return g.super_phase; case 18:return g.phase_ticks;
    case 19:return g.super_owner; case 20:return g.super_target;
    case 21:return g.impact_serial; case 22:return g.counter_serial;
    case 23:return g.groggy_ticks[s]; case 24:return g.voice_serial[s];
    case 25:return g.voice_cue[s]; case 26:return g.impact_x;
    case 27:return g.impact_beat; case 28:return g.impact_y;
    case 29:return g.impact_pulse;
    case 55:return g.players[s].diving_direction;
    case 56:return g.players[s].lying_ticks;
    case 30:return g.players[s].x_velocity;
    case 31:return g.players[s].y_velocity;
    case 32:return g.tick;
    case 33:return g.ball.previous_x; case 34:return g.ball.previous_y;
    case 35:return g.team_kind[s]; case 36:return g.team_member[s];
    case 37:return g.rescue_used[s]; case 38:return g.rescue_warning[s];
    case 39:return g.rescue_effect[s]; case 40:return g.rescue_x[s];
    case 41:return g.rescue_serial[s];
    case 42:return g.server;
    case 53:return g.score_power[s]; case 54:return g.score_base[s]; case 51:return g.counter_chain; case 52:return g.gold_drop; case 43:return g.counter_chain < 2 ? 1 : g.counter_chain>31 ? -1 : 1 << (g.counter_chain - 1);
    case 44:return g.health[s];
    case 45:return g.shield_hits[s];
    case 46:return g.contact_kind[s];
    case 47:return g.ball.expected_landing_x;
    case 48:return g.ball.y_velocity;
    case 49:return TOSS_PRACTICE_REACH_ABOVE;
    case 50:return g.practice_shot_direction;
    default:return 0;
    }
}
int sounds(void) { return game_take_sound_events(&g); }
