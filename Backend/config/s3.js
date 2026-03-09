require('dotenv').config();
const AWS = require('aws-sdk');

// Configure AWS SDK
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'ap-south-1'
});

/**
 * Get admin-specific folder path for file uploads
 * @param {string} adminId - Admin user ID
 * @param {string} adminCompany - Admin company name (fallback folder name)
 * @param {string} fileType - Type of file ('leads/fmb', 'leads/patta-chitta', 'mediators/aadhar', 'mediators/pan')
 * @returns {string} - Admin-specific folder path
 */
const getAdminFolderPath = async (adminId, adminCompany, fileType) => {
  try {
    // If admin has a company name, use it; otherwise use admin ID as fallback
    const folderName = adminCompany && adminCompany.trim() ? adminCompany.trim() : `admin-${adminId}`;
    
    // Construct the path: {folderName}/{fileType}
    // Examples: "CompanyABC/leads/fmb", "admin-123/mediators/aadhar"
    const path = `${folderName}/${fileType}`;
    return path;
  } catch (error) {
    console.error('Error generating admin folder path:', error);
    // Fallback to original structure if there's an error
    return fileType.replace('/', '-docs/');
  }
};

/**
 * Upload file to S3 bucket
 * @param {Object} file - File object from multer
 * @param {string} folder - Folder name in S3 bucket (e.g., 'mediator-docs')
 * @returns {Promise<string>} - S3 file URL
 */
const uploadFileToS3 = async (file, folder = 'uploads') => {
  try {
    // Generate unique filename
    const fileName = `${folder}/${Date.now()}-${file.originalname}`;
    
    // Set up S3 upload parameters
    const params = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: fileName,
      Body: file.buffer,
      ContentType: file.mimetype
    };

    // Upload to S3
    const uploadResult = await s3.upload(params).promise();
    
    // Generate public URL (works for buckets with public access enabled)
    const publicUrl = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION || 'ap-south-1'}.amazonaws.com/${fileName}`;
    
    console.log('File uploaded to S3:', publicUrl);
    return publicUrl;
  } catch (error) {
    console.error('Error uploading file to S3:', error);
    throw new Error('Failed to upload file to S3');
  }
};

/**
 * Delete file from S3 bucket
 * @param {string} fileUrl - Full S3 file URL
 * @returns {Promise<boolean>} - Success status
 */
const deleteFileFromS3 = async (fileUrl) => {
  try {
    if (!fileUrl) return true;

    // Extract key from S3 URL
    const urlParts = fileUrl.split('/');
    const bucketName = urlParts[2].split('.')[0];
    const key = urlParts.slice(3).join('/');

    const params = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: key
    };

    await s3.deleteObject(params).promise();
    console.log('File deleted from S3:', fileUrl);
    return true;
  } catch (error) {
    console.error('Error deleting file from S3:', error);
    throw new Error('Failed to delete file from S3');
  }
};

module.exports = {
  uploadFileToS3,
  deleteFileFromS3,
  getAdminFolderPath,
  s3
};
