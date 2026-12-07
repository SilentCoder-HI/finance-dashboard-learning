import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export const useAppNavigate = () => {
  const navigate = useNavigate();

  return (route: string, rep: boolean = false) => {
    useEffect(() => {
      navigate(route, { replace: rep });
    }, [navigate, route, rep]);
  };
};
