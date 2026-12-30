export interface EventMap {
  game_viewed: Record<string, never>;
  game_started: { game_version: string; dataset_version: string; session_id: string; new_or_returning_player: 'new' | 'returning' };
  game_resumed: { chapter_id: string; round_position: number };
  chapter_intro_viewed: { chapter_id: string };
  chapter_started: { chapter_id: string; selected_round_ids: string[] };
  walk_started: { chapter_id: string; origin_merchant_position: number; destination_merchant_position: number };
  walk_completed: { chapter_id: string; destination_merchant_position: number; transition_duration_ms: number; reduced_motion_enabled: boolean };
  merchant_approached: { chapter_id: string; round_id: string; round_position: number; difficulty_level: number };
  round_viewed: { chapter_id: string; round_id: string; round_position: number; difficulty_level: number; displayed_artwork_ids: string[]; displayed_artwork_order: number[]; target_artwork_id: string; artwork_count: number };
  artwork_inspected: { chapter_id: string; round_id: string; artwork_id: string; artwork_position: number; inspection_duration_ms: number };
  artwork_selected: { chapter_id: string; round_id: string; selected_artwork_id: string; target_artwork_id: string; selected_artwork_position: number; is_target: boolean; difficulty_level: number; artwork_count: number; decision_duration_ms: number };
  round_completed: { chapter_id: string; round_id: string; round_position: number; difficulty_level: number; is_target: boolean; cumulative_score: number };
  chapter_completed: { chapter_id: string; chapter_score: number; chapter_duration_ms: number };
  game_completed: { total_score: number; chapter_scores: Record<string, number>; total_duration_ms: number; valuation_coverage: number; game_version: string; dataset_version: string };
  collection_opened: { collection_size: number; game_completed: boolean };
  collection_artwork_viewed: { artwork_id: string; chapter_id: string; is_target: boolean };
  share_card_generated: { card_format: string; total_score: number };
  share_card_downloaded: { card_format: string };
  share_requested: { share_method: string };
  share_completed: { share_method: string };
  game_link_copied: Record<string, never>;
  game_restarted: { chapter_id: string; round_position: number };
  sound_toggled: { enabled: boolean };
  reduced_motion_toggled: { enabled: boolean };
}
export type EventName = keyof EventMap;
export interface AnalyticsEvent<N extends EventName = EventName> { name: N; properties: EventMap[N]; at: string }
