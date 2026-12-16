-- Grant schema and table privileges (RLS remains enforced on all tables)

grant usage on schema public to anon, authenticated, service_role;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

grant select, insert, update, delete on
  public.businesses,
  public.reviews,
  public.replies,
  public.reply_history,
  public.api_usage_logs,
  public.proof_eval_results,
  public.proof_break_tests,
  public.proof_time_trials
to authenticated;

grant insert on public.leads to anon, authenticated;
