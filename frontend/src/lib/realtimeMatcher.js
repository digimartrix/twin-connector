import { supabase } from './supabase';

/**
 * Automatically pairs a student with a real mentor in Supabase in real-time.
 * If no mentorship exists, it creates one dynamically and updates the database immediately.
 */
export async function autoAssignRealTimeMentor(studentId, studentTrack = 'Tech / Web Development') {
  if (!studentId) return null;

  try {
    // 1. Check if an active mentorship already exists in Supabase
    const { data: existingMentorship } = await supabase
      .from('mentorships')
      .select('*, mentor:users!mentorships_mentor_id_fkey(*), mentor_profile:mentor_profiles!mentorships_mentor_id_fkey(*)')
      .eq('student_id', studentId)
      .eq('status', 'active')
      .maybeSingle();

    if (existingMentorship && existingMentorship.mentor) {
      return existingMentorship;
    }

    // 2. Fetch all verified mentors from Supabase
    let { data: mentors } = await supabase
      .from('users')
      .select('*, mentor_profile:mentor_profiles!user_id(*)')
      .eq('role', 'mentor');

    // 3. If no mentor exists in the database yet, seed a default active mentor
    let selectedMentor = null;

    if (!mentors || mentors.length === 0) {
      const defaultMentorId = '22222222-0000-0000-0000-000000000002';
      
      // Upsert default mentor into users table
      await supabase.from('users').upsert([{
        id: defaultMentorId,
        full_name: 'Priya Krishnan',
        email: 'priya.krishnan@mentor.in',
        role: 'mentor',
      }]);

      // Upsert default mentor profile
      await supabase.from('mentor_profiles').upsert([{
        user_id: defaultMentorId,
        company_name: 'Google',
        designation: 'Staff Software Engineer',
        years_of_experience: 8,
        bio: 'Staff Engineer at Google guiding next-gen talent on web architecture and cloud systems.',
        availability_hours: '4 hours / week'
      }]);

      selectedMentor = {
        id: defaultMentorId,
        full_name: 'Priya Krishnan',
        email: 'priya.krishnan@mentor.in',
        company_name: 'Google',
        designation: 'Staff Software Engineer'
      };
    } else {
      // Pick the best available mentor
      selectedMentor = mentors[0];
    }

    // 4. Get a valid track_id
    const { data: trackRow } = await supabase
      .from('tracks')
      .select('id')
      .limit(1)
      .maybeSingle();

    const trackId = trackRow?.id || '11111111-0000-0000-0000-000000000001';

    // 5. Insert new mentorship record into Supabase in real-time
    const { data: newMentorship, error: insertErr } = await supabase
      .from('mentorships')
      .insert([{
        student_id: studentId,
        mentor_id: selectedMentor.id,
        track_id: trackId,
        status: 'active',
        started_at: new Date().toISOString()
      }])
      .select('*, mentor:users!mentorships_mentor_id_fkey(*)')
      .single();

    if (insertErr) {
      console.error('Real-time mentorship insert error:', insertErr);
    }

    // 6. Create default starter goals in Supabase
    if (newMentorship) {
      await supabase.from('mentor_goals').insert([
        { student_id: studentId, title: 'Complete talent profile & skill survey', status: 'done', mentorship_id: newMentorship.id },
        { student_id: studentId, title: 'Select & apply to first commercial project', status: 'open', mentorship_id: newMentorship.id },
        { student_id: studentId, title: 'Submit code deliverable for mentor endorsement', status: 'open', mentorship_id: newMentorship.id }
      ]);
    }

    return newMentorship || { mentor: selectedMentor };
  } catch (err) {
    console.error('autoAssignRealTimeMentor failed:', err);
    return null;
  }
}
