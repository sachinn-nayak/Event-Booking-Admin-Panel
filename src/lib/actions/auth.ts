'use server';

import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';

export async function sendPasswordResetEmail(email: string): Promise<{ 
  success: boolean; 
  error?: string 
}> {
  try {
    // Normalize email to lowercase
    const normalizedEmail = email.toLowerCase().trim();
    
    // Check if admin exists with this email in our database
    const admin = await prisma.admin.findUnique({
      where: { email: normalizedEmail },
    });

    // If no admin found, return error - DON'T send email
    if (!admin) {
      console.log(`Password reset denied: No admin found for ${normalizedEmail}`);
      return { 
        success: false, 
        error: 'No admin account found with this email address.' 
      };
    }

    console.log(`Password reset approved for admin: ${normalizedEmail}`);

    // Admin exists in our database, now send password reset email via Supabase
    const supabase = await createClient();
    
    const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/admin/reset-password`,
    });

    if (error) {
      console.error('Supabase reset error:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Password reset error:', error);
    return { success: false, error: 'An error occurred. Please try again.' };
  }
}
