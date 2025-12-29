import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

export async function uploadConvertedFile(
  blob: Blob,
  fileName: string
): Promise<string | null> {
  const timestamp = Date.now();
  const path = `${timestamp}_${fileName}`;

  const { error } = await supabase.storage
    .from("converted-files")
    .upload(path, blob, {
      contentType: blob.type,
      upsert: true,
    });

  if (error) {
    console.error("Error uploading file:", error);
    throw error;
  }

  // Get signed URL valid for 1 hour (3600 seconds)
  const { data: signedData, error: signedError } = await supabase.storage
    .from("converted-files")
    .createSignedUrl(path, 3600);

  if (signedError) {
    console.error("Error creating signed URL:", signedError);
    throw signedError;
  }

  return signedData.signedUrl;
}
