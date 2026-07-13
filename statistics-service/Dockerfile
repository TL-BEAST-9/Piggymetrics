FROM eclipse-temurin:17-jre-alpine
COPY target/statistics-service-1.0.0.jar app.jar
EXPOSE 8082
ENTRYPOINT ["java","-jar","/app.jar"]
