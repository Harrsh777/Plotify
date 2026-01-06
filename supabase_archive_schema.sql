-- Add archived_at column to homes table
ALTER TABLE public.homes 
ADD COLUMN IF NOT EXISTS archived_at timestamp with time zone NULL;

-- Add index for better query performance when filtering archived homes
CREATE INDEX IF NOT EXISTS idx_homes_archived_at ON public.homes(archived_at) WHERE archived_at IS NULL;

-- Add comment to the column
COMMENT ON COLUMN public.homes.archived_at IS 'Timestamp when the property was archived. NULL means the property is active.';

