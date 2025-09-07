import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Upload file to Supabase storage
 * @param {File} file - The file to upload
 * @param {string} bucket - The storage bucket name (default: 'crop-images')
 * @returns {Promise<string>} - The public URL of the uploaded file
 */
export async function FileUploadToSupabase(file, bucket = 'crop-images') {
    try {
        // Generate unique filename
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
        
        // Upload file
        const { data, error } = await supabase.storage
            .from(bucket)
            .upload(fileName, file);

        if (error) {
            throw error;
        }

        // Get public URL
        const { data: urlData } = supabase.storage
            .from(bucket)
            .getPublicUrl(fileName);

        return urlData.publicUrl;
    } catch (error) {
        console.error('Error uploading file:', error);
        throw new Error(`Failed to upload file: ${error.message}`);
    }
}

/**
 * Delete file from Supabase storage
 * @param {string} filePath - The file path in storage
 * @param {string} bucket - The storage bucket name (default: 'crop-images')
 * @returns {Promise<boolean>} - Success status
 */
export async function deleteFileFromSupabase(filePath, bucket = 'crop-images') {
    try {
        const { error } = await supabase.storage
            .from(bucket)
            .remove([filePath]);

        if (error) {
            throw error;
        }

        return true;
    } catch (error) {
        console.error('Error deleting file:', error);
        throw new Error(`Failed to delete file: ${error.message}`);
    }
}
