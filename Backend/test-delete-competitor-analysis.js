/**
 * Test script for deleteCompetitorAnalysis endpoint
 * 
 * This script demonstrates how to use the new DELETE endpoint to remove
 * a competitor analysis object from a lead's competitorAnalysis array.
 * 
 * Endpoint: DELETE /api/leads/competitor-analysis/:leadId/:analysisId
 * 
 * Requirements:
 * - Authentication token (JWT) in Authorization header
 * - Valid leadId and analysisId in URL parameters
 */

const axios = require('axios');

// Configuration
const BASE_URL = 'http://13.201.132.94:5000/api/leads';
const AUTH_TOKEN = 'YOUR_JWT_TOKEN_HERE'; // Replace with actual token

// Test data
const TEST_LEAD_ID = 'YOUR_LEAD_ID_HERE';     // Replace with actual lead ID
const TEST_ANALYSIS_ID = 'YOUR_ANALYSIS_ID_HERE'; // Replace with actual analysis ID

/**
 * Delete a competitor analysis from a lead
 */
async function deleteCompetitorAnalysis(leadId, analysisId) {
  try {
    const response = await axios.delete(
      `${BASE_URL}/competitor-analysis/${leadId}/${analysisId}`,
      {
        headers: {
          'Authorization': `Bearer ${AUTH_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('✅ Success:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Get lead details to see competitor analyses
 */
async function getLeadDetails(leadId) {
  try {
    const response = await axios.get(
      `${BASE_URL}/${leadId}`,
      {
        headers: {
          'Authorization': `Bearer ${AUTH_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('📋 Lead Details:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('❌ Error fetching lead:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Example usage
 */
async function example() {
  try {
    console.log('🔍 Fetching lead details...');
    const lead = await getLeadDetails(TEST_LEAD_ID);
    
    if (lead.competitorAnalysis && lead.competitorAnalysis.length > 0) {
      console.log(`\n📊 Found ${lead.competitorAnalysis.length} competitor analyses:`);
      lead.competitorAnalysis.forEach((analysis, index) => {
        console.log(`  ${index + 1}. ID: ${analysis._id}, Developer: ${analysis.developerName}, Project: ${analysis.projectName}`);
      });
      
      // Delete the first analysis as an example
      const analysisToDelete = lead.competitorAnalysis[0];
      console.log(`\n🗑️  Deleting analysis: ${analysisToDelete.developerName} - ${analysisToDelete.projectName}`);
      
      await deleteCompetitorAnalysis(TEST_LEAD_ID, analysisToDelete._id);
      
      console.log('\n✅ Competitor analysis deleted successfully!');
      
      // Verify deletion
      console.log('\n🔍 Verifying deletion...');
      await getLeadDetails(TEST_LEAD_ID);
      
    } else {
      console.log('❌ No competitor analyses found for this lead');
    }
    
  } catch (error) {
    console.error('❌ Example failed:', error.message);
  }
}

// Export functions for use in other files
module.exports = {
  deleteCompetitorAnalysis,
  getLeadDetails,
  example
};

// Run example if this file is executed directly
if (require.main === module) {
  console.log('🚀 Testing deleteCompetitorAnalysis endpoint');
  console.log('⚠️  Make sure to update TEST_LEAD_ID, TEST_ANALYSIS_ID, and AUTH_TOKEN before running\n');
  example();
}
