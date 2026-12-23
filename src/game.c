#include "game.h"

#define EXPECTED_LANDING_LOOP_LIMIT 1000
#define SUPER_FREEZE 1
#define SUPER_CUTIN 2
#define SUPER_LAUNCH 3
#define SUPER_FIRE 4
#define SUPER_COUNTER 5
#define SUPER_EXPLOSION 6
#define SUPER_BOUNCE 7
#define SUPER_GROGGY 8
#define SUPER_FREEZE_TICKS 10
#define SUPER_CUTIN_TICKS 28
#define SUPER_LAUNCH_TICKS 12
#define SUPER_EXPLOSION_TICKS 34
#define SUPER_BOUNCE_TICKS 66
#define SUPER_GROGGY_TICKS 45
static void cue(Game* game, int side, int kind) {
    ++game->voice_serial[side]; game->voice_cue[side] = (uint8_t)kind;
}
static void award_point(Game* game);
static int calculate_expected_landing_x(const Ball* ball);


typedef struct CpuProfile {
    uint8_t reaction_delay;
    uint8_t landing_error;
    uint8_t move_deadzone;
    uint8_t jump_range;
    uint8_t jump_ceiling;
    uint8_t dive_reach;
    uint8_t attack_chance;
    uint8_t move_speed;
    uint8_t mistake_percent;
} CpuProfile;

/* CPU settings for five difficulty tiers. Keep the original card-opening profile separate. */
static const CpuProfile CPU_PROFILES[CPU_STAGE_COUNT] = {
 {17,99,32,21,94,52,15,3,55},
 {14,86,28,26,101,63,23,4,42},
 {9,53,20,36,122,89,44,5,23},
 {4,12,7,52,158,136,82,6,4},
 {2,7,5,58,170,152,92,7,1}
};
static const CpuProfile CARD_OPENING_PROFILE={2,4,4,60,170,156,94,7,0};

static int iabs(int value)
{
    return value < 0 ? -value : value;
}

static int clamp_int(int value, int minimum, int maximum)
{
    if(value < minimum) return minimum;
    if(value > maximum) return maximum;
    return value;
}

static uint8_t clamp_level(uint8_t level)
{
    if(level < 1u) return 1u;
    if(level > CPU_STAGE_COUNT) return CPU_STAGE_COUNT;
    return level;
}

/* Avoid pulling the ARM EABI quotient+remainder helper into the freestanding
 * ROM. All game random divisors are small, but this fixed 16-step routine is
 * fast and deterministic on both host and GBA builds. */
static uint16_t remainder_u16(uint16_t numerator, uint16_t denominator)
{
    uint32_t remainder = 0;
    int bit;
    if(denominator == 0u) return 0u;
    for(bit = 15; bit >= 0; --bit) {
        remainder = (remainder << 1) | ((numerator >> bit) & 1u);
        if(remainder >= denominator) remainder -= denominator;
    }
    return (uint16_t)remainder;
}

/* Same family as the Microsoft C runtime rand() used by many Windows games. */
static uint16_t game_rand(Game* game)
{
    game->rng_state = game->rng_state * 214013u + 2531011u;
    return (uint16_t)((game->rng_state >> 16) & 0x7FFFu);
}

static int card_opening(const Game* game){
    return (game->skills&16u) && game->cpu_level<=2 && game->contacts[1] < (game->cpu_level==1?3:2);
}
static const CpuProfile* cpu_profile(const Game* game)
{
    /* In card runs keep the ball playable, without increasing spike frequency. */
    if(card_opening(game)) return &CARD_OPENING_PROFILE;
    return &CPU_PROFILES[clamp_level(game->cpu_level) - 1u];
}

static void reset_player(Game* game, Player* player, uint8_t is_right, uint8_t computer)
{
    const CpuProfile* profile = cpu_profile(game);
    int signed_error = 0;

    player->is_right = is_right;
    player->computer = computer;
    player->x = is_right ? WORLD_WIDTH - 36 : 36;
    player->y = PLAYER_GROUND_Y;
    player->y_velocity = 0;
    player->x_velocity = 0;
    player->diving_direction = 0;
    player->lying_ticks = 0;
    player->state = PLAYER_NORMAL;
    player->collision_latched = 0;
    player->standby_near_net = (uint8_t)(game_rand(game) & 1u);
    player->strike_x = player->strike_y = 0;
    player->jump_buffer = player->dive_buffer = 0;
    player->power_ticks = 0;
    player->ai_reaction_ticks = 0;
    player->ai_cached_x = 0;
    player->ai_dive_cooldown = 0;
    player->ai_target_x = is_right ? 324 : 108;
    player->ai_mistake = 0;

    if(computer) {
        if(profile->landing_error > 0u) {
            int span = (int)profile->landing_error * 2 + 1;
            signed_error = (int)(remainder_u16(game_rand(game), (uint16_t)span)) -
                           (int)profile->landing_error;
        }
        player->ai_target_error = (int8_t)signed_error;
        player->ai_mistake = (uint8_t)((remainder_u16(game_rand(game), 100u)) < profile->mistake_percent);
    } else {
        player->ai_target_error = 0;
    }
}

static void prepare_round(Game* game)
{
    game->cpu_rebounds = 0;
    for(int s=0;s<2;s++){game->rescue_used[s]=0;game->rescue_warning[s]=0;game->rescue_effect[s]=0;}
    uint8_t p1_computer = game->players[0].computer;
    game->super_phase = 0;
    game->phase_ticks = 0;
    game->counter_window[0] = game->counter_window[1] = 0;
    game->groggy_ticks[0] = game->groggy_ticks[1] = 0;
    uint8_t p2_computer = game->players[1].computer;

    reset_player(game, &game->players[0], 0, p1_computer);
    reset_player(game, &game->players[1], 1, p2_computer);

    game->ball.x = game->server ? WORLD_WIDTH - 56 : 56;
    game->ball.y = 0;
    game->ball.x_velocity = 0;
    game->ball.y_velocity = 1;
    game->ball.previous_x = game->ball.x;
    game->ball.previous_y = game->ball.y;
    game->ball.previous_previous_x = game->ball.x;
    game->ball.previous_previous_y = game->ball.y;
    game->ball.expected_landing_x = game->ball.x;
    game->ball.power_effect_ticks = 0;
    game->ball.rotation = 0;
    game->ball.fine_rotation = 0;
    game->state_ticks = 0;
}

void game_init(Game* game, GameMode mode, uint8_t cpu_level, uint8_t match_win_score)
{
    for(int s=0;s<2;s++){game->team_kind[s]=game->team_member[s]=0;game->rescue_serial[s]=0;game->rescue_x[s]=0;}
    game->super_phase = game->phase_ticks = 0;
    game->super_owner = 0; game->super_target = 1;
    game->impact_x = game->impact_y = 0;
    game->impact_serial = game->counter_serial = game->impact_beat = 0;
    game->skills=game->lit=game->direction=0;game->impact_pulse = 0;
    game->gold_drop=0; game->counter_chain = 0;
    game->voice_serial[0] = game->voice_serial[1] = 0;
    game->voice_cue[0] = game->voice_cue[1] = 0;
    game->toss_practice = 0;
    game->solo_practice = 0;
    game->practice_shot_direction = 0;
    game->contacts[0] = game->contacts[1] = 0;
    game->contact_kind[0] = game->contact_kind[1] = 0;
    game->upper_hits[0] = game->upper_hits[1] = 0;
    game->supers_used[0] = game->supers_used[1] = 0;
    game->charge[0] = game->charge[1] = 0;
    game->super_armed[0] = game->super_armed[1] = 0;
    game->super_ticks = 0;
    game->score_power[0]=game->score_power[1]=game->score_base[0]=game->score_base[1]=0;game->scores[0] = 0;
    game->scores[1] = 0;
    game->deathmatch = 0;
    game->health[0] = game->health[1] = 100;
    game->roulette[0] = game->roulette[1] = 0;
    game->roulette_velocity[0] = game->roulette_velocity[1] = 0;
    game->shield_hits[0] = game->shield_hits[1] = 0;
    game->server = 0;
    game->rally_state = RALLY_GAME_START;
    game->point_winner = 0;
    game->mode = (uint8_t)mode;
    game->cpu_style = 0; game->retry_narrow = 0;
    game->cpu_level = clamp_level(cpu_level);
    game->match_win_score = match_win_score ? match_win_score : MATCH_WIN_SCORE;
    game->state_ticks = 0;
    game->sound_events = 0;
    game->tick = 0;
    game->rng_state = 0x13579BDFu;

    game->players[0].computer = (uint8_t)(mode == GAME_MODE_CPU_DEMO);
    game->players[1].computer = (uint8_t)(mode != GAME_MODE_LINK);
    prepare_round(game);
}

void game_set_team(Game* game, uint8_t side, uint8_t kind, uint8_t member)
{
    side &= 1; kind = kind > 2 ? 0 : kind;
    game->team_kind[side]=kind;
    game->team_member[side]=member % (kind==1?4:kind==2?2:1);
}

/* A partner has no permanent collision box. One readable save per rally,
 * after six warning ticks; supers bypass this safety net. No charge farming. */
static uint8_t partner_save(Game* game)
{
    int side=game->ball.x>=WORLD_HALF_WIDTH;
    Player* player=&game->players[side];
    for(int s=0;s<2;s++)if(s!=side)game->rescue_warning[s]=0;
    if(game->team_kind[side]!=2||game->rescue_used[side]||game->super_phase||game->ball.y_velocity<=0){game->rescue_warning[side]=0;return 0;}
    int endangered=player->state==PLAYER_LYING||player->state==PLAYER_DIVING||iabs(game->ball.x-player->x)>48;
    if(game->ball.y>=170&&endangered&&!game->rescue_warning[side])game->rescue_warning[side]=7;
    if(game->rescue_warning[side]>1)--game->rescue_warning[side];
    if(!game->rescue_warning[side]||game->ball.y+game->ball.y_velocity<BALL_GROUND_Y)return 0;
    if(game->rescue_warning[side]>1){game->ball.y=BALL_GROUND_Y-1;game->ball.previous_x=game->ball.x;game->ball.previous_y=game->ball.y;return 1;}
    game->rescue_used[side]=1;game->rescue_warning[side]=0;game->rescue_effect[side]=18;
    game->rescue_x[side]=game->ball.x;++game->rescue_serial[side];
    game->ball.y=BALL_GROUND_Y-18;game->ball.y_velocity=-16;game->ball.x_velocity=side?-5:5;
    game->ball.previous_x=game->ball.x;game->ball.previous_y=game->ball.y;
    game->ball.power_effect_ticks=0;game->ball.expected_landing_x=(int16_t)calculate_expected_landing_x(&game->ball);
    game->sound_events|=GAME_SOUND_CHU;
    return 1;
}

static void update_ball_rotation(Ball* ball)
{
    int future = (int)ball->fine_rotation + (ball->x_velocity / 2);
    while(future < 0) future += 50;
    while(future > 50) future -= 50;
    ball->fine_rotation = (uint8_t)future;
    ball->rotation = (uint8_t)(future / 10);
}

/* Returns 1 when the ball reaches the ground. */
static uint8_t move_ball_against_world(Ball* ball)
{
    int future_x;
    int future_y;

    ball->previous_previous_x = ball->previous_x;
    ball->previous_previous_y = ball->previous_y;
    ball->previous_x = ball->x;
    ball->previous_y = ball->y;
    update_ball_rotation(ball);

    future_x = ball->x + ball->x_velocity;
    if(future_x < BALL_RADIUS || future_x > WORLD_WIDTH) {
        ball->x_velocity = (int16_t)-ball->x_velocity;
    }

    future_y = ball->y + ball->y_velocity;
    if(future_y < 0) {
        ball->y_velocity = 1;
    }

    if(iabs(ball->x - WORLD_HALF_WIDTH) < NET_HALF_WIDTH && ball->y > NET_TOP_Y) {
        if(ball->y <= NET_BOTTOM_Y) {
            if(ball->y_velocity > 0) ball->y_velocity = (int16_t)-ball->y_velocity;
        } else if(ball->x < WORLD_HALF_WIDTH) {
            ball->x_velocity = (int16_t)-iabs(ball->x_velocity);
        } else {
            ball->x_velocity = (int16_t)iabs(ball->x_velocity);
        }
    }

    future_y = ball->y + ball->y_velocity;
    if(future_y > BALL_GROUND_Y) {
        ball->y_velocity = (int16_t)-ball->y_velocity;
        ball->y = BALL_GROUND_Y;
        return 1;
    }

    ball->y = (int16_t)future_y;
    ball->x = (int16_t)(ball->x + ball->x_velocity);
    ball->y_velocity = (int16_t)(ball->y_velocity + 1);
    return 0;
}

static int calculate_expected_landing_x(const Ball* ball)
{
    int x = ball->x;
    int y = ball->y;
    int x_velocity = ball->x_velocity;
    int y_velocity = ball->y_velocity;
    int loop_counter;

    for(loop_counter = 0; loop_counter < EXPECTED_LANDING_LOOP_LIMIT; ++loop_counter) {
        int future_x = x + x_velocity;
        if(future_x < BALL_RADIUS || future_x > WORLD_WIDTH) x_velocity = -x_velocity;
        if(y + y_velocity < 0) y_velocity = 1;

        if(iabs(x - WORLD_HALF_WIDTH) < NET_HALF_WIDTH && y > NET_TOP_Y) {
            if(y < NET_BOTTOM_Y) {
                if(y_velocity > 0) y_velocity = -y_velocity;
            } else if(x < WORLD_HALF_WIDTH) {
                x_velocity = -iabs(x_velocity);
            } else {
                x_velocity = iabs(x_velocity);
            }
        }

        y += y_velocity;
        if(y > BALL_GROUND_Y) break;
        x += x_velocity;
        y_velocity += 1;
    }
    return x;
}

static uint8_t x_in_player_half(const Player* player, int x)
{
    if(player->is_right) return (uint8_t)(x > WORLD_HALF_WIDTH && x < WORLD_WIDTH);
    return (uint8_t)(x > 0 && x < WORLD_HALF_WIDTH);
}

static void activate_super(Game* game, int side, int vertical_speed)
{
    game->charge[side]=0; ++game->supers_used[side]; game->super_armed[side]=0;
    game->super_ticks=24; game->super_owner=(uint8_t)side; game->super_target=(uint8_t)(side^1);
    game->super_phase=SUPER_FREEZE; game->phase_ticks=SUPER_FREEZE_TICKS;
    game->sound_events|=(1u<<5)|GAME_SOUND_POWER_HIT;
    game->ball.x_velocity=side?-26:26; game->ball.y_velocity=(int16_t)vertical_speed;
    game->ball.power_effect_ticks=24;
}

int game_super_in_flight(const Game* game) { return game->super_phase == SUPER_FIRE; }

void game_setup_counter_practice(Game* game, int receiver_x) {
    game_init(game, GAME_MODE_LINK, 3, 20);
    game->rally_state = RALLY_ACTIVE;
    game->players[0].x = (int16_t)receiver_x;
    game->players[1].x = 350;
    game->ball.x = game->ball.previous_x = game->players[1].x;
    game->ball.y = game->ball.previous_y = game->players[1].y - 30;
    activate_super(game, 1, 0);
}

static uint8_t demo_save_before_ground(Game* game)
{
    Player* receiver;
    int x;

    if(game->mode != GAME_MODE_CPU_DEMO) return 0;
    if(game->rally_state != RALLY_ACTIVE) return 0;
    if(game->ball.y_velocity <= 0) return 0;
    if(game->ball.y + game->ball.y_velocity < BALL_GROUND_Y - 2) return 0;

    receiver = game->ball.x < WORLD_HALF_WIDTH ? &game->players[0] : &game->players[1];
    x = clamp_int(game->ball.x,
                  receiver->is_right ? WORLD_HALF_WIDTH + PLAYER_HALF_LENGTH : PLAYER_HALF_LENGTH,
                  receiver->is_right ? WORLD_WIDTH - PLAYER_HALF_LENGTH : WORLD_HALF_WIDTH - PLAYER_HALF_LENGTH);

    receiver->x = (int16_t)x;
    receiver->y = PLAYER_GROUND_Y;
    receiver->y_velocity = 0;
    receiver->state = PLAYER_POWER_HIT;
    receiver->power_ticks = 6;
    receiver->collision_latched = 1;

    game->ball.y = BALL_GROUND_Y - 18;
    game->ball.x = (int16_t)x;
    game->ball.x_velocity = (int16_t)(((receiver->is_right ? 108 : 324) - x) / 30);
    game->ball.y_velocity = -17;
    game->ball.expected_landing_x = (int16_t)calculate_expected_landing_x(&game->ball);
    game->ball.power_effect_ticks = 8;
    game->sound_events |= GAME_SOUND_POWER_HIT;
    ++game->contacts[receiver->is_right ? 1 : 0];
    cue(game,receiver->is_right ? 1 : 0,2);
    return 1;
}

static PlayerInput computer_input(Game* game, Player* player, const Player* other)
{
    const CpuProfile* profile = cpu_profile(game);
    PlayerInput input = {0, 0, 0};
    int left_boundary = player->is_right ? WORLD_HALF_WIDTH : 0;
    int right_boundary = left_boundary + WORLD_HALF_WIDTH;
    const int defense = card_opening(game) ? 4 : game->cpu_level;
    int landing = game->ball.expected_landing_x;
    int ball_dx = game->ball.x - player->x;
    int landing_dx = landing - player->x;
    int abs_dx = iabs(ball_dx);
    int abs_landing_dx = iabs(landing_dx);
    uint8_t landing_on_side = x_in_player_half(player, landing);

    if(game->mode == GAME_MODE_CPU_DEMO) {
        int target = landing_on_side ? landing : (player->is_right ? 324 : 108);
        target = clamp_int(target, left_boundary + PLAYER_HALF_LENGTH, right_boundary - PLAYER_HALF_LENGTH);
        input.x_direction = (int8_t)(target > player->x + 4 ? 1 : target < player->x - 4 ? -1 : 0);
        return input;
    }

    if(player->ai_dive_cooldown > 0u) --player->ai_dive_cooldown;

    if(player->ai_reaction_ticks > 0u) {
        --player->ai_reaction_ticks;
    } else {
        int target;
        if(landing_on_side) {
            int center_position = left_boundary + WORLD_HALF_WIDTH / 2;
            target = landing + player->ai_target_error;
            if(player->ai_mistake) {
                /* A wrong read still follows the rally, but falls short toward
                 * the middle. Never park for an entire mistaken rally. */
                target = (target + center_position) / 2;
            }
            if(game->ball.y > 150 && x_in_player_half(player, game->ball.x) &&
               defense < 4u && !player->ai_mistake) {
                /* Easier opponents overreact to the current ball position.
                 * Expert and maximum levels keep tracking the true landing. */
                int weight = 4 - (int)defense;
                target = (target * (4 - weight) + game->ball.x * weight) / 4;
            }
        } else {
            int net_position = player->is_right ? WORLD_HALF_WIDTH + 54 : WORLD_HALF_WIDTH - 54;
            int center_position = left_boundary + WORLD_HALF_WIDTH / 2;
            target = (defense >= 4u || player->standby_near_net) ?
                     net_position : center_position + clamp_int(game->ball.x - (other->is_right ? 324 : 108), -72, 72) / 2;
        }
        if(!landing_on_side && player->is_right){
            // Shift the waiting position only. No extra reach or movement speed.
            static const int offsets[6]={0,-18,12,17,0,-12};
            int shift=game->cpu_style==4 ? ((game->contacts[1]&1)?18:-18) : offsets[game->cpu_style];
            target += shift;
        }
        target = clamp_int(target, left_boundary + PLAYER_HALF_LENGTH,
                           right_boundary - PLAYER_HALF_LENGTH);
        player->ai_target_x = (int16_t)target;
        if(iabs(target - player->x) > profile->move_deadzone) {
            player->ai_cached_x = (int8_t)(player->x < target ? 1 : -1);
        } else {
            player->ai_cached_x = 0;
        }
        player->ai_reaction_ticks = profile->reaction_delay;
    }

    input.x_direction = player->ai_cached_x;

    if(player->state == PLAYER_NORMAL) {
        int jump_start_y = 125 - (int)defense * 7;
        uint8_t can_attempt = (uint8_t)(landing_on_side && game->ball.y_velocity > 0 &&
                                       game->ball.y > jump_start_y &&
                                       game->ball.y < profile->jump_ceiling);
        int dynamic_range = (int)profile->jump_range + iabs(game->ball.x_velocity) * 2;
        int intercept_distance = abs_landing_dx;
        if(defense < 4u || (game->cpu_level >= 4u && x_in_player_half(player, game->ball.x))) {
            int live_distance = abs_dx + (defense >= 4u ? 12 : 0);
            if(live_distance < intercept_distance) intercept_distance = live_distance;
        }

        if(can_attempt && intercept_distance <= dynamic_range && !player->ai_mistake) {
            input.y_direction = -1;
        }

        if(landing_on_side && game->ball.y > (220 - (int)defense * 12) &&
           abs_landing_dx > (int)profile->jump_range &&
           abs_landing_dx < (int)profile->dive_reach &&
           player->ai_dive_cooldown == 0u && defense >= 2u && !player->ai_mistake) {
            input.action_pressed = 1;
            input.x_direction = (int8_t)(landing_dx < 0 ? -1 : 1);
            input.y_direction = 0;
            player->ai_dive_cooldown = game->cpu_style==3?9:12;
        }
    } else if(player->state == PLAYER_JUMPING || player->state == PLAYER_POWER_HIT) {
        int steering_dx = (defense >= 4u && landing_on_side) ?
                          landing_dx : ball_dx;
        if(iabs(steering_dx) > profile->move_deadzone / 2) {
            input.x_direction = (int8_t)(steering_dx < 0 ? -1 : 1);
        }

        if(abs_dx < 56 && iabs(game->ball.y - player->y) < 56) {
            const CpuProfile* offense = &CPU_PROFILES[clamp_level(game->cpu_level)-1u];
            uint8_t attack = (uint8_t)(offense->attack_chance >= 100u ||
                                      remainder_u16(game_rand(game), 100u) < offense->attack_chance);
            if(attack && !card_opening(game)) {
                int distance_to_net = player->is_right ?
                                      game->ball.x - WORLD_HALF_WIDTH :
                                      WORLD_HALF_WIDTH - game->ball.x;
                int horizontal_speed;
                int ticks_to_net;
                int projected_y;
                int neutral_ticks;
                int neutral_projected_y;

                input.action_pressed = 1;
                horizontal_speed = (iabs(input.x_direction) + 1) * 10;
                if(distance_to_net < 0) distance_to_net = 0;
                ticks_to_net = (distance_to_net + horizontal_speed - 1) /
                               horizontal_speed;
                projected_y = game->ball.y +
                              (ticks_to_net + 2) * iabs(game->ball.y_velocity) * 2;
                neutral_ticks = ticks_to_net + 2;
                neutral_projected_y = game->ball.y +
                                      neutral_ticks * (neutral_ticks + 1) / 2;

                if(game->cpu_level >= 3u &&
                   projected_y <= NET_TOP_Y - 12 && distance_to_net <= 96) {
                    /* Spike only when the ball will cross above the net. */
                    input.y_direction = 1;
                } else if(game->cpu_level >= 3u &&
                          neutral_projected_y <= NET_TOP_Y - 2) {
                    /* A flat shot clears the net and lands before a fast wall
                     * rebound can catch the CPU while it is still airborne. */
                    input.y_direction = 0;
                } else if(game->cpu_level == 1u &&
                          (game_rand(game) & 3u) == 0u) {
                    input.y_direction = 1;
                } else {
                    /* A lift is safer than drilling the ball into our own
                     * floor from the back court. */
                    input.y_direction = -1;
                }

                if(game->cpu_level >= 4u &&
                   iabs(other->x - WORLD_HALF_WIDTH) < 72) {
                    input.y_direction = -1;
                }
            }
        }
    }

    return input;
}

static void move_player(Game* game, Player* player, PlayerInput input)
{
    int velocity_x = 0;
    int future_x;
    int future_y;
    int move_speed = 6;
    if(!player->is_right && input.x_direction && player->state<PLAYER_DIVING && (game->skills&1)){
        if(game->tick%10)++move_speed;
        game->lit|=1;
    }

    if(player->computer) move_speed = cpu_profile(game)->move_speed;

    const unsigned roulette = game->roulette[player->is_right];
    if((roulette & 4) && ((game->tick + player->is_right) & 1u) && !input.action_pressed) return;
    if(game->groggy_ticks[player->is_right]) return;
    if(player->state == PLAYER_LYING) {
        if(player->lying_ticks > 0) --player->lying_ticks;
        else player->state = PLAYER_NORMAL;
        return;
    }

    if(player->state < PLAYER_DIVING) velocity_x = input.x_direction * move_speed;
    else if(player->state == PLAYER_DIVING) velocity_x = player->diving_direction * 8;

    /* A 1.5x movement buff must not advance gravity, jump or attack timers twice. */
    if((roulette & 64) && !(roulette & 2)) {
        int magnitude = iabs(velocity_x);
        int extra = (magnitude + ((game->tick + player->is_right) & 1u)) / 2;
        velocity_x += velocity_x < 0 ? -extra : extra;
    }

    if((roulette & 8) && player->state < PLAYER_DIVING) {
        const int previous = game->roulette_velocity[player->is_right];
        const int change = (game->tick % 3u) == 0u ? 1 : 0;
        velocity_x = previous + clamp_int(velocity_x - previous,-change,change);
    }
    int old_x = player->x;
    future_x = player->x + velocity_x;
    if(!player->is_right) {
        player->x = (int16_t)clamp_int(future_x, PLAYER_HALF_LENGTH,
                                      WORLD_HALF_WIDTH - PLAYER_HALF_LENGTH);
    } else {
        player->x = (int16_t)clamp_int(future_x, WORLD_HALF_WIDTH + PLAYER_HALF_LENGTH,
                                      WORLD_WIDTH - PLAYER_HALF_LENGTH);
    }

    player->x_velocity = (int8_t)(player->x - old_x);
    game->roulette_velocity[player->is_right] = player->x_velocity;
    if(player->state < PLAYER_DIVING && input.y_direction == -1 &&
       player->y == PLAYER_GROUND_Y) {
        player->y_velocity = -16;
        if(!player->is_right && (game->skills&2)){player->y_velocity=-17;game->lit|=2;}
        player->state = PLAYER_JUMPING;
        game->sound_events |= GAME_SOUND_CHU;
    }

    future_y = player->y + player->y_velocity;
    player->y = (int16_t)future_y;
    if(future_y < PLAYER_GROUND_Y) {
        player->y_velocity = (int16_t)(player->y_velocity + 1);
    } else if(future_y > PLAYER_GROUND_Y) {
        player->y_velocity = 0;
        player->y = PLAYER_GROUND_Y;
        if(player->state == PLAYER_DIVING) {
            player->state = PLAYER_LYING;
            player->lying_ticks = 3;
            if(!player->is_right && (game->skills&4)){player->lying_ticks=1;game->lit|=4;}
        } else {
            player->state = PLAYER_NORMAL;
        }
        player->power_ticks = 0;
    }

    if(input.action_pressed) {
        if(player->state == PLAYER_JUMPING) {
            player->state = PLAYER_POWER_HIT;
            player->power_ticks = 10;
            player->power_upward = input.y_direction == -1;
            player->strike_x = input.x_direction;
            player->strike_y = input.y_direction;
            game->sound_events |= GAME_SOUND_PIKA;
            cue(game,player->is_right,2);
        } else if(player->state == PLAYER_NORMAL && input.x_direction != 0) {
            player->state = PLAYER_DIVING;
            player->diving_direction = input.x_direction;
            player->y_velocity = -5;
            game->sound_events |= GAME_SOUND_CHU;
        }
    }

    if(player->state == PLAYER_POWER_HIT) {
        if(player->power_ticks > 0) --player->power_ticks;
        else player->state = PLAYER_JUMPING;
    }
}

static uint8_t player_ball_overlap(const Game* game, const Player* player, const Ball* ball)
{
    const int reach = player->computer && game->mode != GAME_MODE_CPU_DEMO
        ? PLAYER_HALF_LENGTH - (game->retry_narrow ? 5 : 0) - ((game->skills & 16u) ? 3 : game->cpu_level == 1u ? 7 : game->cpu_level == 2u ? 5 : 3)
        : PLAYER_HALF_LENGTH + (!player->is_right && (game->skills&8) && player->state!=PLAYER_POWER_HIT ? 3 : 0);
    if(!player->computer && player->state == PLAYER_DIVING &&
       (ball->x - player->x)*player->diving_direction > reach &&
       (ball->x - player->x)*player->diving_direction <= reach + 6 &&
       ball->y >= player->y - 12 && ball->y <= player->y + PLAYER_HALF_LENGTH) return 1;
    return (uint8_t)(iabs(ball->x - player->x) <= reach &&
                     iabs(ball->y - player->y) <= PLAYER_HALF_LENGTH);
}

/* Select a serve velocity using the same net, ceiling and floor rules as a match. */
static void practice_toss(Ball* ball, int side, int precision, int power) {
    int target = side ? 108 - precision * 3 : 324 + precision * 3;
    int best_error = 32767;
    for (int speed = 4; speed <= 24; ++speed) {
        for (int lift = 14; lift <= 26; ++lift) {
            Ball trial = *ball;
            trial.x_velocity = (int16_t)(side ? -speed : speed);
            trial.y_velocity = (int16_t)-lift;
            int crossed = 0;
            for (int frame = 0; frame < 64; ++frame) {
                if (move_ball_against_world(&trial)) {
                    if (crossed && (side ? trial.x < WORLD_HALF_WIDTH - 25 : trial.x > WORLD_HALF_WIDTH + 25)) {
                        int error = iabs(trial.x - target) * 2 + iabs(lift - 19) +
                            (power ? frame * 12 : 0);
                        if (error < best_error) {
                            best_error = error;
                            ball->x_velocity = (int16_t)(side ? -speed : speed);
                            ball->y_velocity = (int16_t)-lift;
                        }
                    }
                    break;
                }
                if (trial.x_velocity != (side ? -speed : speed)) break;
                if (side ? trial.x < WORLD_HALF_WIDTH : trial.x > WORLD_HALF_WIDTH) crossed = 1;
            }
        }
    }
}

static void collide_ball_with_player(Game* game, Player* player, PlayerInput input)
{
    Ball* ball = &game->ball;
    int difference = ball->x - player->x;
    int abs_y_velocity;
    int side = player->is_right ? 1 : 0;
    if(!player->computer && player->state == PLAYER_POWER_HIT && !input.x_direction && !input.y_direction) {
        input.x_direction = player->strike_x;
        input.y_direction = player->strike_y;
    }
    if(player->computer && player->is_right && game->cpu_style &&
       player->state==PLAYER_POWER_HIT && game->charge[side]<10 && !player->ai_mistake){
        int gap=ball->x-WORLD_HALF_WIDTH;
        int ticks=(gap+21)/22+1;
        int safe=gap>0 && ball->y+ticks*9+ticks*(ticks-1)/2 < NET_TOP_Y-6;
        int forward=gap>0 && ball->y+ticks*(ticks-1)/2 < NET_TOP_Y-4;
        int far=game->players[0].x<96;
        int style=game->cpu_style;
        if(style==4)style=1+(game->contacts[1]*3+game->tick/11)%3;
        if(style==3 || (style==2 && !far)){
            input.x_direction=1;input.y_direction=0;player->power_upward=0;
        }else if(safe && (style==5 || (style==2 && far))){
            input.x_direction=-1;input.y_direction=1;player->power_upward=0;
        }else if(forward){
            input.x_direction=-1;input.y_direction=0;player->power_upward=0;
        }
    }
    uint8_t upper_shot = (uint8_t)(player->state == PLAYER_POWER_HIT && (player->power_upward || input.y_direction == -1));
    uint8_t super_hit = (uint8_t)(upper_shot && game->charge[side] == 10);
    if(!side){
        game->direction=upper_shot?4:input.y_direction>0?8:input.x_direction<0?1:input.x_direction>0?2:0;
        if((game->skills&8)&&player->state!=PLAYER_POWER_HIT&&iabs(difference)>PLAYER_HALF_LENGTH)game->lit|=8;
    }
    ++game->contacts[side];
    game->contact_kind[side] = player->state == PLAYER_POWER_HIT ? 3 :
        input.toss_direction ? 1 : player->state == PLAYER_DIVING ? 2 :
        player->state == PLAYER_JUMPING ? 4 : 0;
    if(game->mode == GAME_MODE_CPU_DEMO) {
        /* Every demo receive sends a readable arc to the other court. */
        int speed = ((side ? 108 : 324) - ball->x) / 30;
        ball->x_velocity = (int16_t)(side ? clamp_int(speed,-10,-3) : clamp_int(speed,3,10));
        ball->y_velocity = -16;
        ball->power_effect_ticks = 0;
        if(game->charge[side] < 10) ++game->charge[side];
        if(game->charge[side]==10){
            player->y=184;player->y_velocity=0;player->state=PLAYER_POWER_HIT;
            ball->y=154;activate_super(game,side,12);return;
        }
        cue(game,side,2);
        game->sound_events |= GAME_SOUND_POWER_HIT;
        ball->expected_landing_x = (int16_t)calculate_expected_landing_x(ball);
        return;
    }
    if(input.toss_direction && player->state != PLAYER_POWER_HIT) {
        ball->x_velocity = (int16_t)(input.toss_direction * 6);
        ball->y_velocity = -19;
        if (game->toss_practice) practice_toss(ball, side, clamp_int(ball->y - player->y, -18, 18), game->toss_practice == 2);
        ball->power_effect_ticks = game->toss_practice == 2 ? 64 : 0;
        if(game->charge[side] < 10) ++game->charge[side];
        cue(game,side,2);
        ball->expected_landing_x = (int16_t)calculate_expected_landing_x(ball);
        return;
    }
    if(upper_shot && !super_hit)
        ++game->upper_hits[side];

    if(difference < 0) ball->x_velocity = (int16_t)-(iabs(difference) / 3);
    else if(difference > 0) ball->x_velocity = (int16_t)(iabs(difference) / 3);

    if(ball->x_velocity == 0) {
        ball->x_velocity = (int16_t)((int)(remainder_u16(game_rand(game), 3u)) - 1);
    }

    abs_y_velocity = iabs(ball->y_velocity);
    ball->y_velocity = (int16_t)-abs_y_velocity;
    if(abs_y_velocity < 15) ball->y_velocity = -15;

    if(player->state == PLAYER_POWER_HIT) {
        if (game->solo_practice) {
            game->practice_shot_direction = upper_shot ? 4 : input.y_direction > 0 ? 8 :
                input.x_direction < 0 ? 1 : input.x_direction > 0 ? 2 : 0;
        }
        if(ball->x < WORLD_HALF_WIDTH) {
            ball->x_velocity = (int16_t)((iabs(input.x_direction) + 1) * 10);
        } else {
            ball->x_velocity = (int16_t)-((iabs(input.x_direction) + 1) * 10);
        }
        ball->y_velocity = (int16_t)(iabs(ball->y_velocity) * (upper_shot ? -1 : input.y_direction) * 2);
        const int horizontal = input.x_direction * (side ? -1 : 1);
        if(!upper_shot && input.y_direction > 0) {
            const int distance_to_net = iabs(ball->x - WORLD_HALF_WIDTH);
            ball->x_velocity = (int16_t)((side ? -1 : 1) * clamp_int(22 + distance_to_net / 6, 22, 44));
            ball->y_velocity = 9;
        } else if(!upper_shot && input.y_direction == 0 && horizontal != 0) {
            const int toward_other_court = ball->x < WORLD_HALF_WIDTH ? 1 : -1;
            ball->x_velocity = (int16_t)(toward_other_court * (horizontal > 0 ? 22 : 11));
            ball->y_velocity = (int16_t)(horizontal > 0 ? -4 : -20);
        }
        ball->power_effect_ticks = 10;
        game->sound_events |= GAME_SOUND_POWER_HIT;
    } else {
        ball->power_effect_ticks = 0;
    }

    if(super_hit) {
        activate_super(game,side,input.y_direction > 0 ? 12 : -8);
    } else {
        if(game->charge[side] < 10) ++game->charge[side];
        cue(game,side,2);
    }
    ball->expected_landing_x = (int16_t)calculate_expected_landing_x(ball);
}

static void award_point(Game* game)
{
    uint8_t loser = game->ball.x < WORLD_HALF_WIDTH ? 0u : 1u;
    uint8_t winner = (uint8_t)(1u - loser);

    unsigned power=(game->counter_chain?game->counter_chain-1:0)+(game->roulette[winner]&1);
    // Store a match-ending award exactly as a base and power of two.
    if(game->skills)power=0;
    unsigned multiplier=power<31?(1u<<power):game->match_win_score;
    if(game->deathmatch) {
        unsigned damage = (game->super_phase == SUPER_GROGGY ? 28u : 12u) * (power>=7?100:multiplier);
        const uint8_t defense = game->roulette[loser];
        if(defense & 16) { damage = 0; ++game->shield_hits[loser]; }
        else if(defense & 32) damage /= 2;
        game->health[loser] = damage >= game->health[loser] ? 0 : game->health[loser] - damage;
    } else {
        if(power>=31){game->score_power[winner]=power;game->score_base[winner]=game->scores[winner];}
        const unsigned score = game->scores[winner] + multiplier;
        game->scores[winner] = score;
    }
    game->gold_drop=0; game->counter_chain = 0;
    game->super_phase = 0;
    game->groggy_ticks[0] = game->groggy_ticks[1] = 0;
    game->server = winner;
    game->point_winner = winner;
    game->state_ticks = 0;

    if(game->deathmatch ? game->health[loser] == 0 : game->scores[winner] >= game->match_win_score) {
        game->rally_state = RALLY_MATCH_OVER;
        game->players[winner].state = PLAYER_WINNER;
        game->players[loser].state = PLAYER_LOSER;
        cue(game,winner,5); cue(game,loser,6);
        game->sound_events |= GAME_SOUND_PIPIKACHU;
    } else {
        for(int s=0;s<2;s++)if(game->team_kind[s])game->team_member[s]=(game->team_member[s]+1)%(game->team_kind[s]==1?4:2);
        game->rally_state = RALLY_POINT;
    }
}

/* Original Hamo asset scaffold: 10 freeze / 28 cutin / 12 launch,
 * 34 explosion. v46 collision beats: 0,16,24,36,50,66.
 * The trajectory below adapts that documented sequence to this web/GBA core;
 * the v47 release supplies ELF/ROM, not the original current C source. */
static int interpolate(int a, int b, int elapsed, int duration) {
    return a + (b-a)*elapsed/duration;
}
static void bounce_position(Game* g, int elapsed) {
    static const int times[6] = {0,16,24,36,50,66};
    int side=g->super_target, k;
    int xs[6], ys[6];
    xs[0]=g->impact_x; ys[0]=g->impact_y;
    xs[1]=side?350:82; ys[1]=244;
    xs[2]=side?400:32; ys[2]=135;
    xs[3]=side?305:127; ys[3]=32;
    xs[4]=side?248:184; ys[4]=150;
    xs[5]=side?324:108; ys[5]=244;
    for(k=0;k<5;k++) if(elapsed<=times[k+1]) {
        int n=elapsed-times[k], d=times[k+1]-times[k];
        g->players[side].x=(int16_t)interpolate(xs[k],xs[k+1],n,d);
        g->players[side].y=(int16_t)interpolate(ys[k],ys[k+1],n,d);
        break;
    }
}
/* After cut-in and shot motion, airborne players descend and land normally. */
static void settle_airborne_player(Player* player) {
    if(player->y>=PLAYER_GROUND_Y){
        player->y=PLAYER_GROUND_Y;player->y_velocity=0;
        if(player->state==PLAYER_JUMPING||player->state==PLAYER_POWER_HIT){player->state=PLAYER_NORMAL;player->power_ticks=0;}
        return;
    }
    player->y=(int16_t)(player->y+player->y_velocity);
    ++player->y_velocity;
    if(player->y>=PLAYER_GROUND_Y){
        player->y=PLAYER_GROUND_Y;player->y_velocity=0;player->power_ticks=0;
        player->state=player->state==PLAYER_DIVING?PLAYER_LYING:PLAYER_NORMAL;
        if(player->state==PLAYER_LYING)player->lying_ticks=3;
    }
}

static uint8_t advance_super(Game* g, const PlayerInput inputs[2]) {
    int phase=g->super_phase, elapsed;
    if(!phase || phase==SUPER_FIRE)return 0;
    for(int side=0;phase!=SUPER_FREEZE&&phase!=SUPER_CUTIN&&phase!=SUPER_LAUNCH&&side<2;side++){
        if(side==g->super_target&&(phase==SUPER_EXPLOSION||phase==SUPER_BOUNCE||phase==SUPER_GROGGY))continue;
        if((phase==SUPER_EXPLOSION||phase==SUPER_BOUNCE||phase==SUPER_GROGGY)
            && !g->players[side].computer) {
            move_player(g,&g->players[side],inputs[side]);
        } else {
            settle_airborne_player(&g->players[side]);
        }
    }
    if(g->phase_ticks) --g->phase_ticks;
    if(phase==SUPER_LAUNCH&&g->team_kind[g->super_owner]==2){
        int owner=g->super_owner,e=SUPER_LAUNCH_TICKS-g->phase_ticks;
        int direction=owner?-1:1;
        int start=g->players[owner].x,end=clamp_int(start+direction*38,owner?248:32,owner?400:184);
        g->ball.previous_x=g->ball.x;g->ball.previous_y=g->ball.y;
        g->ball.x=(int16_t)interpolate(start,end,e,SUPER_LAUNCH_TICKS);
        g->ball.y=(int16_t)(g->players[owner].y-30-(e<=6?e:12-e)*6);
    }
    if(phase==SUPER_BOUNCE) {
        elapsed=SUPER_BOUNCE_TICKS-g->phase_ticks;
        bounce_position(g,elapsed);
        if(elapsed==16||elapsed==24||elapsed==36||elapsed==50||elapsed==66) {
            ++g->impact_beat; g->impact_pulse=6; g->sound_events|=(1u<<7);
            g->sound_events|=elapsed==24?GAME_SOUND_SUPER_WALL:elapsed==36?GAME_SOUND_SUPER_CEILING:elapsed==50?GAME_SOUND_SUPER_NET:GAME_SOUND_SUPER_GROUND;
        }
    }
    if(phase==SUPER_GROGGY) g->groggy_ticks[g->super_target]=g->phase_ticks;
    if(g->phase_ticks)return 1;
    switch(phase) {
    case SUPER_FREEZE:
        g->super_phase=SUPER_CUTIN;g->phase_ticks=SUPER_CUTIN_TICKS;
        cue(g,g->super_owner,3); break;
    case SUPER_CUTIN:
        for(int side=0;side<2;side++)if(g->players[side].y<PLAYER_GROUND_Y&&g->players[side].y_velocity<0)g->players[side].y_velocity=0;
        g->players[g->super_owner].state=PLAYER_POWER_HIT;g->players[g->super_owner].power_ticks=12;
        g->super_phase=SUPER_LAUNCH;g->phase_ticks=SUPER_LAUNCH_TICKS;
        g->sound_events|=(1u<<6); break;
    case SUPER_LAUNCH: case SUPER_COUNTER:
        if(phase==SUPER_LAUNCH&&g->team_kind[g->super_owner]==2)g->sound_events|=GAME_SOUND_POWER_HIT;
        if(phase==SUPER_LAUNCH&&g->gold_drop){
            int direction=g->super_target?1:-1;
            g->ball.x=g->ball.previous_x=g->players[g->super_target].x-direction*((g->players[g->super_target].y+26)*3/5);
            g->ball.y=g->ball.previous_y=-26;g->ball.x_velocity=direction*15;g->ball.y_velocity=25;
        }
        g->super_phase=SUPER_FIRE;g->phase_ticks=0;g->sound_events|=GAME_SOUND_SUPER_FIRE;break;
    case SUPER_EXPLOSION:
        g->super_phase=SUPER_BOUNCE;g->phase_ticks=SUPER_BOUNCE_TICKS;break;
    case SUPER_BOUNCE:
        g->super_phase=SUPER_GROGGY;g->phase_ticks=SUPER_GROGGY_TICKS;
        g->groggy_ticks[g->super_target]=SUPER_GROGGY_TICKS;break;
    case SUPER_GROGGY:
        g->ball.x=g->super_target?324:108;g->ball.y=BALL_GROUND_Y;
        award_point(g);break;
    }
    return 1;
}
static void super_fire_contact(Game* g, PlayerInput input) {
    int target=g->super_target;
    Player* p=&g->players[target];
    if(p->state==PLAYER_POWER_HIT && g->counter_window[target]) {
        g->super_owner=(uint8_t)target;g->super_target=(uint8_t)(target^1);
        g->super_phase=SUPER_COUNTER;g->phase_ticks=8;
        g->counter_window[target]=0;g->ball.x_velocity=target?-26:26;
        ++g->counter_chain;g->gold_drop=0;
        ++g->counter_serial;cue(g,target,7);g->sound_events|=(1u<<8);
    } else {
        g->super_phase=SUPER_EXPLOSION;g->phase_ticks=SUPER_EXPLOSION_TICKS;
        g->impact_x=p->x;g->impact_y=p->y;
        ++g->impact_serial;++g->impact_beat;g->impact_pulse=6;
        p->state=PLAYER_GROGGY;p->y_velocity=0;p->power_ticks=0;
        g->groggy_ticks[target]=255;g->super_armed[target]=0;
        cue(g,target,4);g->sound_events|=(1u<<7)|GAME_SOUND_SUPER_IMPACT;
    }
    (void)input;
}

void game_tick(Game* game, PlayerInput player_one_input, PlayerInput player_two_input)
{
    PlayerInput inputs[2];
    int index;

    ++game->tick;
    for(int s=0;s<2;s++)if(game->rescue_effect[s])--game->rescue_effect[s];
    game->players[0].x_velocity = game->players[1].x_velocity = 0;
    if(game->impact_pulse) --game->impact_pulse;
    if(game->super_ticks) --game->super_ticks;

    if(game->rally_state == RALLY_GAME_START) {
        if(++game->state_ticks >= GAME_START_TICKS) {
            game->state_ticks = 0;
            game->rally_state = RALLY_ACTIVE;
        }
        return;
    }

    if(game->rally_state == RALLY_POINT) {
        if(++game->state_ticks >= POINT_PAUSE_TICKS) {
            prepare_round(game);
            game->rally_state = RALLY_READY;
            game->state_ticks = 0;
        }
        return;
    }

    if(game->rally_state == RALLY_READY) {
        if(++game->state_ticks >= READY_TICKS) {
            game->state_ticks = 0;
            game->rally_state = RALLY_ACTIVE;
        }
        return;
    }

    if(game->rally_state == RALLY_MATCH_OVER) {
        if(game->state_ticks < 0xFFFFu) ++game->state_ticks;
        return;
    }

    inputs[0] = player_one_input;
    inputs[1] = player_two_input;
    if(advance_super(game, inputs)) return;

    if(game->super_phase == SUPER_FIRE) {
        Player* target=&game->players[game->super_target];
        int dx=target->x-game->ball.x;
        int dy=target->y-game->ball.y;
        if(game->gold_drop && dy>25)dx=dx*25/dy;
        game->ball.previous_x=game->ball.x;game->ball.previous_y=game->ball.y;
        game->ball.x=(int16_t)(game->ball.x+clamp_int(dx,-26,26));
        game->ball.y=(int16_t)(game->ball.y+clamp_int(target->y-game->ball.y,-18,game->gold_drop?25:18));
        game->ball.power_effect_ticks=24;
    } else {
    if(partner_save(game)||demo_save_before_ground(game)) {
        ++game->ball.rotation;
    } else if(move_ball_against_world(&game->ball)) {
        game->sound_events |= GAME_SOUND_BALL_GROUND;
        award_point(game);
        return;
    }

    }
    game->ball.expected_landing_x = (int16_t)calculate_expected_landing_x(&game->ball);

    if(game->players[0].computer) {
        inputs[0] = computer_input(game, &game->players[0], &game->players[1]);
    }
    if(game->players[1].computer) {
        inputs[1] = computer_input(game, &game->players[1], &game->players[0]);
    }

    for(index=0;index<2;index++) {
        if(game->counter_window[index]) --game->counter_window[index];
        if(inputs[index].action_pressed) game->counter_window[index]=4;
    }
    for(index=0;index<2;index++) {
        Player* player = &game->players[index];
        PlayerInput motion = inputs[index];
        const int16_t previous_x = player->x;
        if(!player->computer && !game->super_phase && !game->groggy_ticks[index]){
            if(player->jump_buffer) --player->jump_buffer;
            if(player->dive_buffer) --player->dive_buffer;
            if(motion.y_direction==1) player->jump_buffer=0;
            if(motion.y_direction==-1 && !motion.action_pressed &&
               ((player->y_velocity>0 && player->y>=PLAYER_GROUND_Y-40 && player->state<PLAYER_DIVING)
                || (player->state==PLAYER_LYING && player->lying_ticks<=1))) player->jump_buffer=3;
            if(player->state<PLAYER_DIVING && player->y==PLAYER_GROUND_Y){
                if(player->jump_buffer && !motion.action_pressed) motion.y_direction=-1;
                if(motion.y_direction==-1) player->dive_buffer=0;
                else if(player->state==PLAYER_NORMAL && motion.action_pressed && !motion.x_direction) player->dive_buffer=3;
                else if(player->dive_buffer && motion.x_direction) motion.action_pressed=1;
            }
            if(player->state==PLAYER_POWER_HIT && (motion.x_direction || motion.y_direction)){
                player->strike_x=motion.x_direction;
                player->strike_y=motion.y_direction;
            }
        }else player->jump_buffer=player->dive_buffer=0;
        move_player(game, player, motion);
        if(player->state==PLAYER_DIVING || player->state==PLAYER_JUMPING || player->state==PLAYER_POWER_HIT){
            if(player->y_velocity<0)player->jump_buffer=0;
            player->dive_buffer=0;
        }
        const uint8_t boost = game->roulette[index];
        if(boost & 2) {
            motion.action_pressed = 0;
            move_player(game, player, motion);
            player->x_velocity = (int8_t)(player->x - previous_x);
        }
    }

    if(game->super_phase==SUPER_FIRE) {
        int target=game->super_target;
        if(player_ball_overlap(game, &game->players[target],&game->ball))
            super_fire_contact(game,inputs[target]);
        return;
    }
    for(index = 0; index < 2; ++index) {
        Player* player = &game->players[index];
        if(game->solo_practice && index == 1) continue;
        if(player_ball_overlap(game, player, &game->ball)) {
            if(!player->collision_latched) {
                collide_ball_with_player(game, player, inputs[index]);
                // Recover from a repeating CPU self-pass without changing contact reach.
                if(player->computer && player->is_right && game->mode!=GAME_MODE_CPU_DEMO &&
                   (game->skills&16u) && game->cpu_level<=2 && !game->super_phase &&
                   game->contacts[1]<=(game->cpu_level==1?3:2)){
                    int aim=clamp_int(game->players[0].x,64,150);
                    int ticks=game->ball.y>150?33:38;
                    game->ball.x_velocity=(int16_t)clamp_int((aim-game->ball.x-ticks/2)/ticks,-10,-3);
                    game->ball.y_velocity=-16;
                    game->ball.expected_landing_x=(int16_t)calculate_expected_landing_x(&game->ball);
                    game->cpu_rebounds=0;
                } else if(!player->computer || game->mode==GAME_MODE_CPU_DEMO ||
                   player->state==PLAYER_POWER_HIT || game->super_phase) game->cpu_rebounds=0;
                else if(++game->cpu_rebounds>=3){
                    game->cpu_rebounds=0;
                    game->ball.x_velocity=(int16_t)clamp_int((96-game->ball.x)/30,-11,-4);
                    game->ball.y_velocity=-17;
                    game->ball.expected_landing_x=(int16_t)calculate_expected_landing_x(&game->ball);
                }
                player->collision_latched = 1;
            }
        } else {
            player->collision_latched = 0;
        }
    }

    if(game->ball.power_effect_ticks > 0) --game->ball.power_effect_ticks;
}

uint16_t game_take_sound_events(Game* game)
{
    uint16_t events = game->sound_events;
    game->sound_events = 0;
    return events;
}

uint8_t game_match_winner(const Game* game)
{
    if(game->rally_state != RALLY_MATCH_OVER) return 0xFFu;
    return game->point_winner;
}

uint8_t game_state_checksum(const Game* game)
{
    uint32_t hash = 0x9E3779B9u;
    int i;
#define MIX(value) do { hash ^= (uint32_t)(uint16_t)(value) + 0x7F4A7C15u + (hash << 6) + (hash >> 2); } while(0)
    MIX(game->ball.x); MIX(game->ball.y);
    MIX(game->ball.x_velocity); MIX(game->ball.y_velocity);
    MIX(game->scores[0]); MIX(game->scores[1]);
    MIX(game->server); MIX(game->rally_state); MIX(game->state_ticks);
    MIX(game->tick); MIX(game->rng_state); MIX(game->cpu_level);
    MIX(game->super_ticks); MIX(game->super_phase); MIX(game->phase_ticks);
    MIX(game->super_owner); MIX(game->super_target);
    MIX(game->impact_x); MIX(game->impact_y); MIX(game->impact_serial);
    MIX(game->counter_serial); MIX(game->impact_beat);
    MIX(game->impact_pulse);
    for(i = 0; i < 2; ++i) {
        MIX(game->team_kind[i]);MIX(game->team_member[i]);MIX(game->rescue_used[i]);
        MIX(game->rescue_warning[i]);MIX(game->rescue_effect[i]);MIX(game->rescue_x[i]);MIX(game->rescue_serial[i]);
        MIX(game->counter_window[i]); MIX(game->groggy_ticks[i]);
        MIX(game->voice_serial[i]); MIX(game->voice_cue[i]);
        MIX(game->charge[i]); MIX(game->super_armed[i]);
        MIX(game->players[i].x); MIX(game->players[i].y);
        MIX(game->players[i].y_velocity); MIX(game->players[i].state);
        MIX(game->players[i].power_ticks); MIX(game->players[i].collision_latched);
    }
#undef MIX
    hash ^= hash >> 16;
    hash ^= hash >> 8;
    return (uint8_t)(hash & 0x0Fu);
}

