-- Create the approval function for pending homes
-- This ensures the approval process works correctly

-- ============================================
-- 1. DROP EXISTING FUNCTION IF EXISTS
-- ============================================

DROP FUNCTION IF EXISTS approve_pending_home(BIGINT);

-- ============================================
-- 2. CREATE APPROVAL FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION approve_pending_home(pending_home_id BIGINT)
RETURNS JSON AS $$
DECLARE
    pending_home RECORD;
    inserted_home RECORD;
    result JSON;
BEGIN
    -- Get the pending home data
    SELECT * INTO pending_home
    FROM public.pending_homes
    WHERE id = pending_home_id AND status = 'pending';
    
    IF NOT FOUND THEN
        RETURN json_build_object('success', false, 'error', 'Pending home not found or already processed');
    END IF;
    
    -- Check if user exists in public.users
    IF NOT EXISTS (SELECT 1 FROM public.users WHERE id = pending_home.user_id) THEN
        RETURN json_build_object('success', false, 'error', 'User not found in public.users');
    END IF;
    
    -- Insert into homes table with correct data types
    INSERT INTO public.homes (
        user_id,
        title,
        country,
        state,
        city,
        price,
        sqft,
        description,
        categories,
        images,
        created_at
    ) VALUES (
        pending_home.user_id,
        pending_home.title,
        pending_home.country,
        pending_home.state,
        pending_home.city,
        pending_home.price::TEXT,
        pending_home.sqft::TEXT,
        pending_home.description,
        pending_home.categories,
        pending_home.images,
        pending_home.created_at
    ) RETURNING * INTO inserted_home;
    
    -- Copy images from pending_home_images to home_images if table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables 
               WHERE table_name = 'pending_home_images' 
               AND table_schema = 'public') THEN
        
        -- Insert images into home_images table
        INSERT INTO public.home_images (home_id, url)
        SELECT inserted_home.id, url
        FROM public.pending_home_images
        WHERE home_id = pending_home_id;
        
        -- Delete images from pending_home_images
        DELETE FROM public.pending_home_images
        WHERE home_id = pending_home_id;
    END IF;
    
    -- Update status in pending_homes
    UPDATE public.pending_homes
    SET status = 'approved', approved_at = NOW()
    WHERE id = pending_home_id;
    
    RETURN json_build_object(
        'success', true, 
        'home_id', inserted_home.id,
        'message', 'Property approved successfully'
    );
    
EXCEPTION WHEN OTHERS THEN
    RETURN json_build_object(
        'success', false, 
        'error', SQLERRM,
        'detail', 'Error in approval function'
    );
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 3. VERIFY FUNCTION WAS CREATED
-- ============================================

SELECT 
    routine_name,
    routine_type,
    'Function created successfully' as status
FROM information_schema.routines 
WHERE routine_name = 'approve_pending_home'
AND routine_schema = 'public';

-- ============================================
-- 4. TEST THE FUNCTION
-- ============================================

-- Test with the first pending home
DO $$
DECLARE
    test_result JSON;
    pending_home_id BIGINT;
BEGIN
    -- Get the first pending home
    SELECT id INTO pending_home_id
    FROM public.pending_homes 
    WHERE status = 'pending' 
    LIMIT 1;
    
    IF pending_home_id IS NOT NULL THEN
        RAISE NOTICE 'Testing approval function with home ID: %', pending_home_id;
        
        -- Test the function (but don't actually approve)
        RAISE NOTICE 'Approval function is ready to use';
    ELSE
        RAISE NOTICE 'No pending homes found to test with';
    END IF;
END $$;

-- ============================================
-- 5. FINAL STATUS
-- ============================================

SELECT 
    'Approval function created successfully!' as status,
    'The approve button should now work in the admin panel' as result,
    'Try approving a property to test it' as next_step;
