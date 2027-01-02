export function computeReadiness({ user, carCount, docTypesPresent }) {
  let score = 10;
  const recommendations = [];

  if (user?.phone) score += 5;
  else {
    recommendations.push({
      id: 'p1',
      points: '+5%',
      text: 'Add a phone number for renewal alerts',
      action: 'Update profile',
      link: '/profile',
    });
  }

  if (user?.address) score += 5;
  else {
    recommendations.push({
      id: 'p2',
      points: '+5%',
      text: 'Set your city for local service matching',
      action: 'Update profile',
      link: '/profile',
    });
  }

  if (docTypesPresent.has('License')) score += 20;
  else {
    recommendations.push({
      id: 'd2',
      points: '+20%',
      text: 'Upload your Driving License',
      action: 'Upload document',
      link: '/documents',
    });
  }

  if (carCount > 0) {
    score += 10;
    if (docTypesPresent.has('RC')) score += 15;
    else {
      recommendations.push({
        id: 'd3',
        points: '+15%',
        text: 'Upload your Vehicle RC certificate',
        action: 'Upload document',
        link: '/documents',
      });
    }

    if (docTypesPresent.has('Insurance')) score += 20;
    else {
      recommendations.push({
        id: 'd4',
        points: '+20%',
        text: 'Add an active insurance policy',
        action: 'Upload document',
        link: '/documents',
      });
    }

    if (docTypesPresent.has('PUC')) score += 15;
    else {
      recommendations.push({
        id: 'd5',
        points: '+15%',
        text: 'Upload your PUC certificate',
        action: 'Upload document',
        link: '/documents',
      });
    }
  } else {
    recommendations.push({
      id: 'c1',
      points: '+10%',
      text: 'Register your first vehicle to begin tracking',
      action: 'Add vehicle',
      link: '/my-cars',
    });
  }

  const securityScore = Math.min(score, 100);
  let securityRank = 'Rookie';
  if (securityScore >= 100) securityRank = 'Fleet Master';
  else if (securityScore >= 75) securityRank = 'Road Ready';
  else if (securityScore >= 40) securityRank = 'Protected';

  return { securityScore, securityRank, recommendations };
}
