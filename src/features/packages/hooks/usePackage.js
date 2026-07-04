import { useState, useEffect } from 'react';

const usePackage = (packageId) => {
  const [packageData, setPackageData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!packageId) return;

    setLoading(true);
    setError(null);

    // Placeholder fetch logic
    const fetchPackage = async () => {
      try {
        setPackageData({ id: packageId, title: 'Sample Package' });
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPackage();
  }, [packageId]);

  return { packageData, loading, error };
};

export default usePackage;
