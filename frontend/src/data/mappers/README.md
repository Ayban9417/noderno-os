# Data Mappers

Future Supabase generated `Database` row types should be mapped here into the domain models in `frontend/src/types/business.ts`.

Keep React components insulated from raw table shapes:

```text
Supabase row
  -> mapper
  -> domain model
  -> metric/view model
  -> React component
```

Do not duplicate generated database row types manually long term.
