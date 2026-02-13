import { getQuizQuestions, submitQuizAnswers } from "@/services/quiz";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { IQuizAnswerSubmit } from "@/interfaces/quiz";
import { toast } from "sonner";

// Hook para obtener preguntas del quiz
export function useGetQuiz() {
  return useQuery({
    queryKey: ['quiz-questions'],
    queryFn: async () => {
      const response = await getQuizQuestions();
      return response.data;
    },
    staleTime: 10 * 60 * 1000, // 10 minutos - las preguntas no cambian frecuentemente
  });
}

// Hook para enviar respuestas del quiz con TanStack Query
export function useSubmitQuiz() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (answers: IQuizAnswerSubmit[]) => {
      if (!session?.user?.id) {
        throw new Error("No user session found");
      }

      const formData = new FormData();
      
      answers.forEach((answer, index) => {
        formData.append(`quiz_answers[${index}]quiz_question`, answer.quiz_question.toString());
        formData.append(`quiz_answers[${index}]answer`, answer.answer);
        formData.append(`quiz_answers[${index}]ponderation`, answer.ponderation);
      });

      const response = await submitQuizAnswers(session.user.id, formData);
      return response.data;
    },
    onSuccess: () => {
      // Invalidar cache del atleta para refrescar has_completed_quiz
      queryClient.invalidateQueries({ queryKey: ['athlete'] });
      toast.success("Quiz submitted successfully!");
    },
    onError: (error: any) => {
      toast.error("Failed to submit quiz. Please try again.");
      console.error("Quiz submission error:", error);
    },
  });
}


